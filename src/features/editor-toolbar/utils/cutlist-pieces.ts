import {
	getObjectsTree,
	isCutlistObject,
	type CutlistObject,
	type SceneCategory,
	type SceneGroup,
	type SceneObject,
} from "~/features/editor-3d";

// A visible piece to cut, with the name of its category (its group's, for grouped objects) and whether
// it's left out of the cutlist (by its own flag or its group's)
export type CutlistPiece = {
	category: string;
	isExcluded: boolean;
	object: CutlistObject;
};

export type GetVisibleCutlistPiecesParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// Visible pieces to cut in the order of the objects list, each with the name of its category (its
// group's, for grouped objects) and whether it's left out of the cutlist
export function getVisibleCutlistPieces(params: GetVisibleCutlistPiecesParams): CutlistPiece[] {
	const tree = getObjectsTree(params);
	const orderedObjects = [
		...tree.categories.flatMap(({ category, groups, objects }) =>
			[...groups.flatMap((group) => group.objects), ...objects].map((object) => ({
				category: category.name,
				object,
			})),
		),
		...[...tree.groups.flatMap((group) => group.objects), ...tree.objects].map((object) => ({
			category: "",
			object,
		})),
	];
	const excludedGroupIds = new Set(
		params.groups.filter((group) => group.isExcludedFromCutlist).map(({ id }) => id),
	);

	return orderedObjects.flatMap(({ category, object }) => {
		if (isVisibleCutlistObject(object) === false) return [];

		return [{ category, isExcluded: isExcludedFromCutlist({ excludedGroupIds, object }), object }];
	});
}

// --- UTILS ---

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
