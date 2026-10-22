import type { Axis, Vector3 } from "../core/types";
import type { SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getCopiesOffset, getCopySources } from "./copy-objects";
import { resizeObjects } from "./resize-objects";
import { rotateObjects } from "./rotate-objects";
import {
	excludeGuideIds,
	getObjectsBox,
	getObjectsByIds,
	keepCornerInPlace,
	updateObjects,
} from "./utils";

type ResizeObjectsParams = {
	axis: Axis;

	// Where the min face of the objects ends up along the axis (see `resizeObjects`)
	min?: number;

	side: 1 | -1;
	size: number;
};

// Commands that change several objects at once, as a single piece (e.g. the current selection).
// NOTE: The commands that move, resize, rotate, duplicate or change the props of the objects skip the
//       guides (see `excludeGuideIds`), and do nothing (no undo step) when only guides are given
export const objectsCommands = {
	setObjectPositions(positions: Record<string, Vector3>): void {
		const objectIds = excludeGuideIds(Object.keys(positions));

		if (objectIds.length === 0) return;

		recordChange({ coalesceKey: `positions:${objectIds.join()}` });
		updateObjects(objectIds, (object) => ({
			...object,
			position: positions[object.id] ?? object.position,
		}));
	},

	// Moves the objects by the given offset (in millimeters), used by the arrow keys
	nudgeObjects(ids: string[], offset: Partial<Vector3>): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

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

	// Moves the objects by the given offset (in millimeters) as a single undo step that never merges
	// with other changes, unlike `nudgeObjects`. Used by the corner move.
	// NOTE: The offset is not rounded, so a corner can land exactly on a corner with half millimeters
	translateObjects(ids: string[], offset: Vector3): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

		recordChange();
		updateObjects(objectIds, (object) => ({
			...object,
			position: {
				x: object.position.x + offset.x,
				y: object.position.y + offset.y,
				z: object.position.z + offset.z,
			},
		}));
	},

	// Moves the objects so the min corner of the whole set lands on the given coordinates
	moveObjectsCorner(ids: string[], corner: Partial<Vector3>): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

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

	// Same as `updateObjectProps`, but for several objects of the same type (e.g. the finish of
	// every selected wood sheet)
	updateObjectsProps(ids: string[], props: Partial<SceneObject["props"]>): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

		recordChange({ coalesceKey: `props:${objectIds.join()}:${Object.keys(props).join()}` });
		updateObjects(objectIds, (object) =>
			keepCornerInPlace({
				previous: object,
				next: { ...object, props: { ...object.props, ...props } } as SceneObject,
			}),
		);
	},

	// Resizes the objects as a single piece along a world axis (see `resizeObjects`)
	resizeObjects(ids: string[], { axis, min, side, size }: ResizeObjectsParams): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

		const resizedObjects = resizeObjects({
			axis,
			min,
			objects: getObjectsByIds(objectIds),
			side,
			size,
		});

		recordChange({ coalesceKey: `resize-objects:${objectIds.join()}` });
		updateObjects(objectIds, (object) => resizedObjects.find(({ id }) => id === object.id) ?? object);
	},

	rotateObjects(ids: string[], axis: Axis, direction: 1 | -1): void {
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length === 0) return;

		const rotatedObjects = rotateObjects({ axis, direction, objects: getObjectsByIds(objectIds) });

		recordChange();
		updateObjects(objectIds, (object) => rotatedObjects.find(({ id }) => id === object.id) ?? object);
	},

	// Places the copies next to the originals (see `getCopiesOffset`), in the same categories
	duplicateObjects(objectIds: string[]): void {
		const { categories, groups, objects } = useEditorStore.getState();
		const selectedObjects = getObjectsByIds(excludeGuideIds(objectIds));

		if (selectedObjects.length === 0) return;

		const { newGroups, newObjects } = createObjectCopies({
			...getCopySources({ groups, objects, sourceObjects: selectedObjects }),
			offset: getCopiesOffset({ copyIndex: 0, objects: selectedObjects }),
			targetCategoryIds: categories.map(({ id }) => id),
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
