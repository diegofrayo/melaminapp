import type { SceneCategory, SceneGroup, SceneObject } from "./scene-object.types";

type ObjectsTreeGroup = {
	group: SceneGroup;
	objects: SceneObject[];
};

export type ObjectsTreeCategory = {
	category: SceneCategory;
	groups: ObjectsTreeGroup[];

	// Ungrouped objects of the category
	objects: SceneObject[];
};

type GetObjectsTreeParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

type GetObjectsTreeReturn = {
	categories: ObjectsTreeCategory[];

	// Groups and ungrouped objects without a category (the root of the list)
	groups: ObjectsTreeGroup[];
	objects: SceneObject[];
};

// Tree shown by the objects list (and followed by the cutlist): categories with their groups and ungrouped objects, then the groups
// and ungrouped objects without a category. Inside each container the items keep the order of the
// scene arrays, which is the order the user gave them by dragging.
export function getObjectsTree({
	categories,
	groups,
	objects,
}: GetObjectsTreeParams): GetObjectsTreeReturn {
	const treeGroups = groups.map((group) => ({
		group,
		objects: objects.filter((object) => object.groupId === group.id),
	}));
	const ungroupedObjects = objects.filter((object) => object.groupId === null);

	return {
		categories: categories.map((category) => ({
			category,
			groups: treeGroups.filter(({ group }) => group.categoryId === category.id),
			objects: ungroupedObjects.filter((object) => object.categoryId === category.id),
		})),
		groups: treeGroups.filter(({ group }) => group.categoryId === null),
		objects: ungroupedObjects.filter((object) => object.categoryId === null),
	};
}
