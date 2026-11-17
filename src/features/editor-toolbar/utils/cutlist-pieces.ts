import {
	getObjectsTree,
	isCutlistObject,
	type CutlistObject,
	type ObjectsTreeCategory,
	type SceneCategory,
	type SceneGroup,
	type SceneObject,
} from "~/features/editor-3d";

// A visible piece to cut, with the name shown first in its description (`parentName`) and whether it's
// left out of the cutlist (by its own flag or its group's)
export type CutlistPiece = {
	// Name of the piece's group when it's in one, otherwise of its category ("" when it has neither)
	parentName: string;
	isExcluded: boolean;
	object: CutlistObject;
};

export type GetVisibleCutlistPiecesParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// Visible pieces to cut in the order of the objects list, each with the name of its group (or of its
// category, for ungrouped objects) and whether it's left out of the cutlist
export function getVisibleCutlistPieces(params: GetVisibleCutlistPiecesParams): CutlistPiece[] {
	const tree = getObjectsTree(params);
	const orderedObjects = [
		...tree.categories.flatMap(({ category, groups, objects }) => [
			...getGroupsObjects(groups),
			...objects.map((object) => ({ parentName: category.name, object })),
		]),
		...getGroupsObjects(tree.groups),
		...tree.objects.map((object) => ({ parentName: "", object })),
	];
	const excludedGroupIds = new Set(
		params.groups.filter((group) => group.isExcludedFromCutlist).map(({ id }) => id),
	);

	return orderedObjects.flatMap(({ object, parentName }) => {
		if (isVisibleCutlistObject(object) === false) return [];

		return [{ parentName, isExcluded: isExcludedFromCutlist({ excludedGroupIds, object }), object }];
	});
}

// --- UTILS ---

type ObjectWithParentName = {
	object: SceneObject;
	parentName: string;
};

// The objects of each group, in order, with their group's name
function getGroupsObjects(groups: ObjectsTreeCategory["groups"]): ObjectWithParentName[] {
	return groups.flatMap(({ group, objects }) =>
		objects.map((object) => ({ object, parentName: group.name })),
	);
}

function isVisibleCutlistObject(object: SceneObject): object is CutlistObject {
	return isCutlistObject(object) && object.isHidden === false;
}

type IsExcludedFromCutlistParams = {
	excludedGroupIds: Set<string>;
	object: CutlistObject;
};

// NOTE: The group wins: a sheet of an excluded group is left out even if its own flag is off
function isExcludedFromCutlist({ excludedGroupIds, object }: IsExcludedFromCutlistParams): boolean {
	return (
		object.props.isExcludedFromCutlist ||
		(object.groupId !== null && excludedGroupIds.has(object.groupId))
	);
}
