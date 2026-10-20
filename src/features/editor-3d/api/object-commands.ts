import { getPositionFromCorner, getRotatedSize } from "../core/bounds";
import { getInsertionPosition, getSpawnPosition, type InsertionTarget } from "../core/placement";
import { rotateQuarterTurn } from "../core/rotation";
import type { Axis, Vector3 } from "../core/types";
import { getObjectBox, getObjectDefinition } from "../objects/registry";
import type { SceneObject, SceneObjectType } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { setRenamingObjectId } from "../store/interaction-store";
import { createUniqueName, keepCornerInPlace, updateObjects } from "./utils";

// Commands that change a single object
export const objectCommands = {
	// Without a target, the object is placed on the floor, to the right of the rest of the scene
	addObject(type: SceneObjectType, target?: InsertionTarget): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition(type);
		const props = definition.createProps();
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
					? getSpawnPosition({ existingBoxes: objects.map(getObjectBox), size })
					: getInsertionPosition({ size, target }),
			rotation,
			groupId: null,
			categoryId: null,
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
