import { getPositionFromCorner, getRotatedSize } from "../core/bounds";
import { getInsertionPosition, getSpawnPosition, type InsertionTarget } from "../core/placement";
import { rotateQuarterTurn } from "../core/rotation";
import type { Axis, Vector3 } from "../core/types";
import { GUIDE_LINE_MOVABLE_AXES } from "../objects/guide-line/guide-line.constants";
import type { GuideLineAxis, GuideLineObject } from "../objects/guide-line/guide-line.types";
import { getGuideLinePosition } from "../objects/guide-line/guide-line.utils";
import type { MeasuringTapeObject } from "../objects/measuring-tape/measuring-tape.types";
import { getObjectBox, getObjectDefinition, isGuideObject } from "../objects/registry";
import type { SceneObject, SceneObjectType } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { setRenamingObjectId } from "../store/interaction-store";
import { createUniqueName, excludeGuideIds, keepCornerInPlace, updateObjects } from "./utils";

type AddGuideLineParams = {
	// Axis the line runs along (see `GuideLineAxis`)
	axis: GuideLineAxis;
	// Marks a depth (a vertical guide from a Z measurement, see `GuideLineProps`)
	isDepthGuide: boolean;
	// In millimeters: a point of the line (vertical guides are moved down to the floor, see
	// `getGuideLinePosition`)
	position: Vector3;
};

type AddMeasuringTapeParams = {
	// In millimeters
	length: number;
	// In millimeters: center of the tape
	position: Vector3;
	// Points the tape along a world axis (see `computeTapePlacement`)
	rotation: Vector3;
};

// Commands that change a single object.
// NOTE: The commands that move, resize or rotate the object do nothing (no undo step) on a guide (see
//       `excludeGuideIds`)
export const objectCommands = {
	// Without a target, the object is placed on the floor, to the right of the rest of the scene
	addObject(type: SceneObjectType, target?: InsertionTarget): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition(type);
		const props = definition.createProps();
		// NOTE: Guides have no box, so they never change where a new object goes
		const existingBoxes = objects.filter((object) => !isGuideObject(object)).map(getObjectBox);
		const rotation = definition.defaultRotation ?? { x: 0, y: 0, z: 0 };
		const size = getRotatedSize({ size: definition.getSize(props), rotation });
		// NOTE: TypeScript can't correlate the type with the props of its definition, so it needs a cast
		const newObject = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: definition.label, usedNames: objects.map(({ name }) => name) }),
			type,
			props,
			position:
				target === undefined
					? getSpawnPosition({ existingBoxes, size })
					: getInsertionPosition({ size, target }),
			rotation,
			groupId: null,
			categoryId: null,
			isHidden: false,
		} as SceneObject;

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectIds: [newObject.id] });
	},

	// Adds a measuring tape between two points (see `placementCommands.completePlacement`) as a single
	// undo step, and selects it like `addObject`
	addMeasuringTape({ length, position, rotation }: AddMeasuringTapeParams): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition("measuring-tape");
		const newObject: MeasuringTapeObject = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: definition.label, usedNames: objects.map(({ name }) => name) }),
			type: "measuring-tape",
			props: { ...(definition.createProps() as MeasuringTapeObject["props"]), length },
			position,
			rotation,
			groupId: null,
			categoryId: null,
			isHidden: false,
		};

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectIds: [newObject.id] });
	},

	// Adds a guide line (see `measureCommands.completeMeasurement`) as a single undo step. Unlike
	// `addObject`, the selection doesn't change, so the user can keep measuring
	addGuideLine({ axis, isDepthGuide, position }: AddGuideLineParams): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition("guide-line");
		const newObject: GuideLineObject = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: definition.label, usedNames: objects.map(({ name }) => name) }),
			type: "guide-line",
			props: { axis, isDepthGuide },
			position: getGuideLinePosition({ axis, position }),
			rotation: { x: 0, y: 0, z: 0 },
			groupId: null,
			categoryId: null,
			isHidden: false,
		};

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject] });
	},

	// Shows the input to rename the object in the objects list
	startObjectRename(objectId: string): void {
		setRenamingObjectId(objectId);
	},

	finishObjectRename(): void {
		setRenamingObjectId(null);
	},

	renameObject(objectId: string, name: string): void {
		recordChange({ coalesceKey: `rename-object:${objectId}` });
		updateObjects([objectId], (object) => ({ ...object, name }));
	},

	// NOTE: Resizing keeps the min corner (left, bottom, back) in place, so objects grow to the
	//       right, up and to the front, and never sink below the floor
	updateObjectProps(objectId: string, props: Partial<SceneObject["props"]>): void {
		if (isGuideId(objectId)) return;

		recordChange({ coalesceKey: `props:${objectId}:${Object.keys(props).join()}` });
		updateObjects([objectId], (object) =>
			keepCornerInPlace({
				previous: object,
				next: { ...object, props: { ...object.props, ...props } } as SceneObject,
			}),
		);
	},

	moveObjectCorner(objectId: string, corner: Partial<Vector3>): void {
		if (isGuideId(objectId)) return;

		recordChange({ coalesceKey: `corner:${objectId}:${Object.keys(corner).join()}` });
		updateObjects([objectId], (object) => {
			const newCorner = { ...getObjectBox(object).min, ...corner };
			const size = getObjectDefinition(object.type).getSize(object.props);

			return {
				...object,
				position: getPositionFromCorner({ corner: newCorner, rotation: object.rotation, size }),
			};
		});
	},

	// Moves a guide line only along the axes allowed for its orientation (see `GUIDE_LINE_MOVABLE_AXES`);
	// the other axes of `position` are ignored. Does nothing (no undo step) on other objects
	moveGuideLine(objectId: string, position: Partial<Vector3>): void {
		const guide = useEditorStore.getState().objects.find((object) => object.id === objectId);

		if (guide?.type !== "guide-line") return;

		const { axis } = guide.props;
		const movedAxes = GUIDE_LINE_MOVABLE_AXES[axis].filter((movableAxis) => movableAxis in position);

		if (movedAxes.length === 0) return;

		recordChange({ coalesceKey: `guide-position:${objectId}:${movedAxes.join()}` });
		updateObjects([objectId], (object) => {
			const nextPosition = { ...object.position };

			movedAxes.forEach((movedAxis) => {
				nextPosition[movedAxis] = position[movedAxis] ?? nextPosition[movedAxis];
			});

			return { ...object, position: getGuideLinePosition({ axis, position: nextPosition }) };
		});
	},

	rotateObject(objectId: string, axis: Axis, direction: 1 | -1): void {
		if (isGuideId(objectId)) return;

		recordChange();
		updateObjects([objectId], (object) =>
			keepCornerInPlace({
				previous: object,
				next: { ...object, rotation: rotateQuarterTurn({ axis, direction, rotation: object.rotation }) },
			}),
		);
	},
};

// --- UTILS ---

function isGuideId(objectId: string): boolean {
	return excludeGuideIds([objectId]).length === 0;
}
