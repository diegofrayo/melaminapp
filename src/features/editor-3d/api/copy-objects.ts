import { getIntlayer } from "intlayer";

import type { Vector3 } from "../core/types";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import { createUniqueName } from "./utils";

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
