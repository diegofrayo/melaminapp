import { getIntlayer } from "intlayer";

import { getAxisMapping } from "../core/bounds";
import { SPAWN_GAP_MM } from "../core/placement";
import type { Axis, Vector3 } from "../core/types";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import { createUniqueName, getObjectsBox } from "./utils";

export const GROUP_LABEL = getIntlayer("editor-api").groupLabel;

type GetWholeGroupsParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	sourceObjects: SceneObject[];
};

// Groups whose objects are all included in the source objects
export function getWholeGroups({ groups, objects, sourceObjects }: GetWholeGroupsParams): SceneGroup[] {
	const sourceIds = sourceObjects.map(({ id }) => id);

	return groups.filter((group) => {
		const groupObjects = objects.filter((object) => object.groupId === group.id);

		return groupObjects.length > 0 && groupObjects.every((object) => sourceIds.includes(object.id));
	});
}

type CreateObjectCopiesParams = {
	offset: Vector3;
	sourceObjects: SceneObject[];

	// Groups to recreate for the copies. Copies of objects from other groups are left ungrouped.
	sourceGroups: SceneGroup[];

	// Names already in the scene, so the copies get unique ones
	usedGroupNames: string[];
	usedObjectNames: string[];
};

type CreateObjectCopiesReturn = {
	newGroups: SceneGroup[];
	newObjects: SceneObject[];
};

// Creates copies of the source objects (and their groups) with new ids, moved by the given offset
export function createObjectCopies({
	offset,
	sourceGroups,
	sourceObjects,
	usedGroupNames,
	usedObjectNames,
}: CreateObjectCopiesParams): CreateObjectCopiesReturn {
	const groupNames = [...usedGroupNames];
	const objectNames = [...usedObjectNames];
	const newGroupIds = new Map<string, string>();
	const newGroups = sourceGroups.map((group): SceneGroup => {
		const newGroup = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: GROUP_LABEL, usedNames: groupNames }),
		};

		groupNames.push(newGroup.name);
		newGroupIds.set(group.id, newGroup.id);

		return newGroup;
	});
	const newObjects = sourceObjects.map((object): SceneObject => {
		const name = createUniqueName({ label: object.name.replace(/ \d+$/, ""), usedNames: objectNames });
		objectNames.push(name);

		return {
			...structuredClone(object),
			id: crypto.randomUUID(),
			name,
			position: {
				x: object.position.x + offset.x,
				y: object.position.y + offset.y,
				z: object.position.z + offset.z,
			},
			groupId: object.groupId === null ? null : (newGroupIds.get(object.groupId) ?? null),
			isHidden: false,
		};
	});

	return { newGroups, newObjects };
}

type GetCopiesOffsetParams = {
	// Number of copies already placed, so every new copy goes next to the previous one
	copyIndex: number;
	objects: SceneObject[];
};

// Offset to place the copies (pasted or duplicated) next to the originals. They go along the depth
// (local z) of the objects, which is the thickness of the boards, so they pile up like a stack:
// - not rotated: the depth is on the z axis, so the copies go to the front
// - rotated around y: the depth is on the x axis, so the copies go to the left
// - rotated around x: the depth is on the y axis, so the copies go up (higher elevation)
// NOTE: Objects with different depth axes (e.g. a piece of furniture) are placed to the right
export function getCopiesOffset({ copyIndex, objects }: GetCopiesOffsetParams): Vector3 {
	const box = getObjectsBox(objects);
	const depthAxes = new Set(objects.map(({ rotation }) => getDepthAxis(rotation)));
	const [depthAxis] = depthAxes;
	const { axis, direction } =
		depthAxes.size === 1 && depthAxis !== undefined
			? { axis: depthAxis, direction: COPIES_DIRECTIONS[depthAxis] }
			: { axis: "x" as const, direction: 1 };
	const distance = (box.max[axis] - box.min[axis] + SPAWN_GAP_MM) * (copyIndex + 1) * direction;

	return { x: 0, y: 0, z: 0, [axis]: distance };
}

// --- UTILS ---

// World axis where the depth (local z) of an object ends up after its rotation
function getDepthAxis(rotation: Vector3): Axis {
	const axisMapping = getAxisMapping(rotation);

	return (["x", "y", "z"] as const).find((worldAxis) => axisMapping[worldAxis] === "z") ?? "z";
}

// --- CONSTANTS ---

const COPIES_DIRECTIONS: Record<Axis, 1 | -1> = { x: -1, y: 1, z: 1 };
