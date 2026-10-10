import { SPAWN_GAP_MM } from "../core/placement";
import type { Axis, Vector3 } from "../core/types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getWholeGroups } from "./copy-objects";
import { rotateObjects } from "./rotate-objects";
import { getObjectsBox, getObjectsByIds, updateObjects } from "./utils";

// Commands that change several objects at once, as a single piece (e.g. the current selection)
export const objectsCommands = {
	setObjectPositions(positions: Record<string, Vector3>): void {
		const objectIds = Object.keys(positions);

		recordChange({ coalesceKey: `positions:${objectIds.join()}` });
		updateObjects(objectIds, (object) => ({
			...object,
			position: positions[object.id] ?? object.position,
		}));
	},

	// Moves the objects by the given offset (in millimeters), used by the arrow keys
	nudgeObjects(objectIds: string[], offset: Partial<Vector3>): void {
		recordChange({ coalesceKey: `nudge:${objectIds.join()}` });
		updateObjects(objectIds, (object) => ({
			...object,
			position: {
				x: object.position.x + (offset.x ?? 0),
				y: object.position.y + (offset.y ?? 0),
				z: object.position.z + (offset.z ?? 0),
			},
		}));
	},

	// Moves the objects so the min corner of the whole set lands on the given coordinates
	moveObjectsCorner(objectIds: string[], corner: Partial<Vector3>): void {
		const { min } = getObjectsBox(getObjectsByIds(objectIds));
		const offset = {
			x: (corner.x ?? min.x) - min.x,
			y: (corner.y ?? min.y) - min.y,
			z: (corner.z ?? min.z) - min.z,
		};

		recordChange({ coalesceKey: `objects-corner:${objectIds.join()}:${Object.keys(corner).join()}` });
		updateObjects(objectIds, (object) => ({
			...object,
			position: {
				x: object.position.x + offset.x,
				y: object.position.y + offset.y,
				z: object.position.z + offset.z,
			},
		}));
	},

	rotateObjects(objectIds: string[], axis: Axis, direction: 1 | -1): void {
		const rotatedObjects = rotateObjects({ axis, direction, objects: getObjectsByIds(objectIds) });

		recordChange();
		updateObjects(objectIds, (object) => rotatedObjects.find(({ id }) => id === object.id) ?? object);
	},

	// Places the copies right next to the originals, on their right side
	duplicateObjects(objectIds: string[]): void {
		const { groups, objects } = useEditorStore.getState();
		const sourceObjects = getObjectsByIds(objectIds);

		if (sourceObjects.length === 0) return;

		const box = getObjectsBox(sourceObjects);
		const { newGroups, newObjects } = createObjectCopies({
			offset: { x: box.max.x - box.min.x + SPAWN_GAP_MM, y: 0, z: 0 },
			sourceGroups: getWholeGroups({ groups, objects, sourceObjects }),
			sourceObjects,
			usedGroupNames: groups.map(({ name }) => name),
			usedObjectNames: objects.map(({ name }) => name),
		});

		recordChange();
		useEditorStore.setState({
			groups: [...groups, ...newGroups],
			objects: [...objects, ...newObjects],
			selectedObjectIds: newObjects.map(({ id }) => id),
		});
	},

	// Hidden objects are also removed from the selection, since they can't be seen nor edited in 3D
	setObjectsHidden(objectIds: string[], isHidden: boolean): void {
		recordChange();
		updateObjects(objectIds, (object) => ({ ...object, isHidden }));

		if (isHidden) {
			useEditorStore.setState((state) => ({
				selectedObjectIds: state.selectedObjectIds.filter((id) => !objectIds.includes(id)),
			}));
		}
	},

	showAllObjects(): void {
		const hiddenObjectIds = useEditorStore
			.getState()
			.objects.filter((object) => object.isHidden)
			.map(({ id }) => id);

		if (hiddenObjectIds.length === 0) return;

		recordChange();
		updateObjects(hiddenObjectIds, (object) => ({ ...object, isHidden: false }));
	},

	removeObjects(objectIds: string[]): void {
		recordChange();
		useEditorStore.setState((state) => {
			const objects = state.objects.filter((object) => !objectIds.includes(object.id));

			return {
				groups: state.groups.filter((group) => objects.some((object) => object.groupId === group.id)),
				objects,
				selectedObjectIds: state.selectedObjectIds.filter((id) => !objectIds.includes(id)),
			};
		});
	},
};
