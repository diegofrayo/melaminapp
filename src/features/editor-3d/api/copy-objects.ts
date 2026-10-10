import type { Vector3 } from "../core/types";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import { createUniqueName } from "./utils";

export const GROUP_LABEL = "Furniture";

type CopyObjectsParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	offset: Vector3;
	sourceObjects: SceneObject[];
};

type CopyObjectsReturn = {
	newGroups: SceneGroup[];
	newObjects: SceneObject[];
};

// Creates copies of the source objects, moved by the given offset. When a whole group is copied,
// the copies get a new group too; copies of only part of a group are left ungrouped.
export function copyObjects({
	groups,
	objects,
	offset,
	sourceObjects,
}: CopyObjectsParams): CopyObjectsReturn {
	const usedObjectNames = objects.map(({ name }) => name);
	const usedGroupNames = groups.map(({ name }) => name);
	const newGroupIds = new Map<string, string>();
	const newGroups: SceneGroup[] = [];

	groups.forEach((group) => {
		const groupObjects = objects.filter((object) => object.groupId === group.id);
		const isWholeGroupCopied = groupObjects.every((object) => sourceObjects.includes(object));

		if (groupObjects.length === 0 || !isWholeGroupCopied) return;

		const newGroup = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: GROUP_LABEL, usedNames: usedGroupNames }),
		};
		usedGroupNames.push(newGroup.name);
		newGroupIds.set(group.id, newGroup.id);
		newGroups.push(newGroup);
	});

	const newObjects = sourceObjects.map((object): SceneObject => {
		const label = object.name.replace(/ \d+$/, "");
		const name = createUniqueName({ label, usedNames: usedObjectNames });
		usedObjectNames.push(name);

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
		};
	});

	return { newGroups, newObjects };
}
