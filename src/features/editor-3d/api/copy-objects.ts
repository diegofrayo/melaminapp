import { getIntlayer } from "intlayer";

import { getAxisMapping } from "../core/bounds";
import { SPAWN_GAP_MM } from "../core/placement";
import type { Axis, AxisAlignedBox, Vector3 } from "../core/types";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import { getObjectCategoryId } from "./category-utils";
import { createUniqueName, getObjectsBox } from "./utils";

export const GROUP_LABEL = getIntlayer("editor-api").groupLabel;

type GetCopySourcesParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	sourceObjects: SceneObject[];
};

type GetCopySourcesReturn = {
	sourceGroups: SceneGroup[];
	sourceObjects: SceneObject[];
};

// What to copy from the source objects: the groups whose objects are all included are copied as
// groups; the objects of the other groups are copied ungrouped, in the category of their group
export function getCopySources({
	groups,
	objects,
	sourceObjects,
}: GetCopySourcesParams): GetCopySourcesReturn {
	const sourceIds = sourceObjects.map(({ id }) => id);
	const sourceGroups = groups.filter((group) => {
		const groupObjects = objects.filter((object) => object.groupId === group.id);

		return groupObjects.length > 0 && groupObjects.every((object) => sourceIds.includes(object.id));
	});

	return {
		sourceGroups,
		sourceObjects: sourceObjects.map((object) =>
			object.groupId === null || sourceGroups.some((group) => group.id === object.groupId)
				? object
				: { ...object, groupId: null, categoryId: getObjectCategoryId({ groups, object }) },
		),
	};
}

type CreateObjectCopiesParams = {
	offset: Vector3;

	// Objects of groups that are not in the source groups must be ungrouped (see `getCopySources`)
	sourceObjects: SceneObject[];

	// Groups to recreate for the copies
	sourceGroups: SceneGroup[];

	// Categories the copies can keep. The copies of items from any other category go to the root.
	targetCategoryIds: string[];

	// Names already in the scene, so the copies get unique ones
	usedGroupNames: string[];
	usedObjectNames: string[];
};

type CreateObjectCopiesReturn = {
	newGroups: SceneGroup[];
	newObjects: SceneObject[];
};

// Creates copies of the source objects (and their groups) with new ids, moved by the given offset.
// The copies keep the category of their source.
export function createObjectCopies({
	offset,
	sourceGroups,
	sourceObjects,
	targetCategoryIds,
	usedGroupNames,
	usedObjectNames,
}: CreateObjectCopiesParams): CreateObjectCopiesReturn {
	const groupNames = [...usedGroupNames];
	const objectNames = [...usedObjectNames];
	const newGroupIds = new Map<string, string>();
	const toTargetCategoryId = (categoryId: string | null): string | null =>
		categoryId !== null && targetCategoryIds.includes(categoryId) ? categoryId : null;
	const newGroups = sourceGroups.map((group): SceneGroup => {
		const newGroup = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: GROUP_LABEL, usedNames: groupNames }),
			categoryId: toTargetCategoryId(group.categoryId),
			isExcludedFromCutlist: group.isExcludedFromCutlist,
		};

		groupNames.push(newGroup.name);
		newGroupIds.set(group.id, newGroup.id);

		return newGroup;
	});
	const newObjects = sourceObjects.map((object): SceneObject => {
		const name = createUniqueName({ label: object.name.replace(/ \d+$/, ""), usedNames: objectNames });
		const groupId = object.groupId === null ? null : (newGroupIds.get(object.groupId) ?? null);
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
			groupId,
			categoryId: groupId === null ? toTargetCategoryId(object.categoryId) : null,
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
// NOTE: Flat objects (e.g. texts) have no depth, so stacking them would only move the copies a bit
//       closer to the camera. They're placed below the originals instead, like the next line of a
//       text, or above them when going below would sink them under the floor.
export function getCopiesOffset({ copyIndex, objects }: GetCopiesOffsetParams): Vector3 {
	const box = getObjectsBox(objects);
	const { axis, direction } = getCopiesDirection({ box, objects });
	const distance = (box.max[axis] - box.min[axis] + SPAWN_GAP_MM) * (copyIndex + 1);
	const isBelowFloor = axis === "y" && direction === -1 && box.min.y - distance < 0;

	return { x: 0, y: 0, z: 0, [axis]: distance * (isBelowFloor ? 1 : direction) };
}

// --- UTILS ---

type GetCopiesDirectionParams = {
	box: AxisAlignedBox;
	objects: SceneObject[];
};

type GetCopiesDirectionReturn = {
	axis: Axis;
	direction: 1 | -1;
};

function getCopiesDirection({ box, objects }: GetCopiesDirectionParams): GetCopiesDirectionReturn {
	const depthAxes = new Set(objects.map(({ rotation }) => getWorldAxis({ localAxis: "z", rotation })));
	const [depthAxis] = depthAxes;

	if (depthAxes.size !== 1 || depthAxis === undefined) return { axis: "x", direction: 1 };

	const isFlat = box.max[depthAxis] - box.min[depthAxis] === 0;
	const heightAxes = new Set(objects.map(({ rotation }) => getWorldAxis({ localAxis: "y", rotation })));
	const [heightAxis] = heightAxes;

	if (isFlat && heightAxes.size === 1 && heightAxis !== undefined) {
		return { axis: heightAxis, direction: FLAT_COPIES_DIRECTIONS[heightAxis] };
	}

	return { axis: depthAxis, direction: COPIES_DIRECTIONS[depthAxis] };
}

type GetWorldAxisParams = {
	localAxis: Axis;
	rotation: Vector3;
};

// World axis where a local axis of an object ends up after its rotation
function getWorldAxis({ localAxis, rotation }: GetWorldAxisParams): Axis {
	const axisMapping = getAxisMapping(rotation);

	return (
		(["x", "y", "z"] as const).find((worldAxis) => axisMapping[worldAxis] === localAxis) ?? localAxis
	);
}

// --- CONSTANTS ---

const COPIES_DIRECTIONS: Record<Axis, 1 | -1> = { x: -1, y: 1, z: 1 };

// The copies of flat objects go down when standing (y), and to the front when lying (z)
const FLAT_COPIES_DIRECTIONS: Record<Axis, 1 | -1> = { x: 1, y: -1, z: 1 };
