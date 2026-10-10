import { getAxisMapping, getPositionFromCorner } from "../core/bounds";
import { getDuplicatePosition, getSpawnPosition } from "../core/placement";
import { rotateQuarterTurn } from "../core/rotation";
import type { Axis, Vector3 } from "../core/types";
import { getObjectBox, getObjectDefinition } from "../objects/registry";
import type { SceneObject, SceneObjectType } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";

type ResizeObjectParams = {
	axis: Axis;
	side: 1 | -1;
	size: number;
};

export const objectCommands = {
	addObject(type: SceneObjectType): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition(type);
		const props = definition.createProps();
		const newObject: SceneObject = {
			id: crypto.randomUUID(),
			name: createObjectName({ objects, label: definition.label }),
			type,
			props,
			position: getSpawnPosition({
				existingBoxes: objects.map(getObjectBox),
				size: definition.getSize(props),
			}),
			rotation: { x: 0, y: 0, z: 0 },
		};

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectId: newObject.id });
	},

	// NOTE: Resizing keeps the min corner (left, bottom, back) in place, so objects grow to the
	//       right, up and to the front, and never sink below the floor
	updateObjectProps(objectId: string, props: Partial<SceneObject["props"]>): void {
		recordChange({ coalesceKey: `props:${objectId}:${Object.keys(props).join()}` });
		updateObject(objectId, (object) =>
			keepCornerInPlace({ previous: object, next: { ...object, props: { ...object.props, ...props } } }),
		);
	},

	moveObjectCorner(objectId: string, corner: Partial<Vector3>): void {
		recordChange({ coalesceKey: `corner:${objectId}:${Object.keys(corner).join()}` });
		updateObject(objectId, (object) => {
			const newCorner = { ...getObjectBox(object).min, ...corner };
			const size = getObjectDefinition(object.type).getSize(object.props);

			return {
				...object,
				position: getPositionFromCorner({ corner: newCorner, rotation: object.rotation, size }),
			};
		});
	},

	// Moves the object by the given offset (in millimeters), used by the arrow keys
	nudgeObject(objectId: string, offset: Partial<Vector3>): void {
		recordChange({ coalesceKey: `nudge:${objectId}` });
		updateObject(objectId, (object) => ({
			...object,
			position: {
				x: object.position.x + (offset.x ?? 0),
				y: object.position.y + (offset.y ?? 0),
				z: object.position.z + (offset.z ?? 0),
			},
		}));
	},

	setObjectPosition(objectId: string, position: Vector3): void {
		recordChange({ coalesceKey: `position:${objectId}` });
		updateObject(objectId, (object) => ({ ...object, position }));
	},

	// Resizes the object along a world axis. The face on the opposite `side` stays in place.
	resizeObject(objectId: string, { axis, side, size }: ResizeObjectParams): void {
		recordChange({ coalesceKey: `resize:${objectId}` });
		updateObject(objectId, (object) => {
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
			};
		});
	},

	rotateObject(objectId: string, axis: Axis, direction: 1 | -1): void {
		recordChange();
		updateObject(objectId, (object) =>
			keepCornerInPlace({
				previous: object,
				next: { ...object, rotation: rotateQuarterTurn({ axis, direction, rotation: object.rotation }) },
			}),
		);
	},

	duplicateObject(objectId: string): void {
		const { objects } = useEditorStore.getState();
		const original = objects.find((object) => object.id === objectId);

		if (!original) return;

		const newObject: SceneObject = {
			...structuredClone(original),
			id: crypto.randomUUID(),
			name: createObjectName({ objects, label: getObjectDefinition(original.type).label }),
			position: getDuplicatePosition({ box: getObjectBox(original), position: original.position }),
		};

		recordChange();
		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectId: newObject.id });
	},

	removeObject(objectId: string): void {
		recordChange();
		useEditorStore.setState((state) => ({
			objects: state.objects.filter((object) => object.id !== objectId),
			selectedObjectId: state.selectedObjectId === objectId ? null : state.selectedObjectId,
		}));
	},

	selectObject(objectId: string): void {
		useEditorStore.setState({ selectedObjectId: objectId });
	},

	clearSelection(): void {
		useEditorStore.setState({ selectedObjectId: null });
	},
};

// --- UTILS ---

function updateObject(objectId: string, updater: (object: SceneObject) => SceneObject): void {
	useEditorStore.setState((state) => ({
		objects: state.objects.map((object) => (object.id === objectId ? updater(object) : object)),
	}));
}

type KeepCornerInPlaceParams = {
	next: SceneObject;
	previous: SceneObject;
};

function keepCornerInPlace({ next, previous }: KeepCornerInPlaceParams): SceneObject {
	const corner = getObjectBox(previous).min;
	const size = getObjectDefinition(next.type).getSize(next.props);

	return { ...next, position: getPositionFromCorner({ corner, rotation: next.rotation, size }) };
}

type CreateObjectNameParams = {
	label: string;
	objects: SceneObject[];
};

function createObjectName({ label, objects }: CreateObjectNameParams): string {
	const usedNames = new Set(objects.map((object) => object.name));
	let index = 1;

	while (usedNames.has(`${label} ${index}`)) index += 1;

	return `${label} ${index}`;
}
