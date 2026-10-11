import { getAxisMapping, getPositionFromCorner } from "../core/bounds";
import { getSpawnPosition } from "../core/placement";
import { rotateQuarterTurn } from "../core/rotation";
import type { Axis, Vector3 } from "../core/types";
import { getObjectBox, getObjectDefinition } from "../objects/registry";
import type { SceneObject, SceneObjectType } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { setRenamingObjectId } from "../store/interaction-store";
import { createUniqueName, updateObjects } from "./utils";

type ResizeObjectParams = {
	axis: Axis;
	side: 1 | -1;
	size: number;
};

// Commands that change a single object
export const objectCommands = {
	addObject(type: SceneObjectType): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition(type);
		const props = definition.createProps();
		// NOTE: TypeScript can't correlate the type with the props of its definition, so it needs a cast
		const newObject = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: definition.label, usedNames: objects.map(({ name }) => name) }),
			type,
			props,
			position: getSpawnPosition({
				existingBoxes: objects.map(getObjectBox),
				size: definition.getSize(props),
			}),
			rotation: { x: 0, y: 0, z: 0 },
			groupId: null,
			isHidden: false,
		} as SceneObject;

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectIds: [newObject.id] });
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
		recordChange({ coalesceKey: `props:${objectId}:${Object.keys(props).join()}` });
		updateObjects([objectId], (object) =>
			keepCornerInPlace({
				previous: object,
				next: { ...object, props: { ...object.props, ...props } } as SceneObject,
			}),
		);
	},

	moveObjectCorner(objectId: string, corner: Partial<Vector3>): void {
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

	// Resizes the object along a world axis. The face on the opposite `side` stays in place.
	resizeObject(objectId: string, { axis, side, size }: ResizeObjectParams): void {
		recordChange({ coalesceKey: `resize:${objectId}` });
		updateObjects([objectId], (object) => {
			const definition = getObjectDefinition(object.type);
			const box = getObjectBox(object);
			const localAxis = getAxisMapping(object.rotation)[axis];
			const props = definition.setSize(object.props, {
				...definition.getSize(object.props),
				[localAxis]: size,
			});
			const corner = side === 1 ? box.min : { ...box.min, [axis]: box.max[axis] - size };

			return {
				...object,
				props,
				position: getPositionFromCorner({
					corner,
					rotation: object.rotation,
					size: definition.getSize(props),
				}),
			} as SceneObject;
		});
	},

	rotateObject(objectId: string, axis: Axis, direction: 1 | -1): void {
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

type KeepCornerInPlaceParams = {
	next: SceneObject;
	previous: SceneObject;
};

function keepCornerInPlace({ next, previous }: KeepCornerInPlaceParams): SceneObject {
	const corner = getObjectBox(previous).min;
	const size = getObjectDefinition(next.type).getSize(next.props);

	return { ...next, position: getPositionFromCorner({ corner, rotation: next.rotation, size }) };
}
