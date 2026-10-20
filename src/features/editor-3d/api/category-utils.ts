import type { SceneCategory, SceneGroup, SceneObject } from "../objects/scene-object.types";

export type CategoryNameError = "empty" | "duplicate";

type GetCategoryNameErrorParams = {
	categories: SceneCategory[];
	name: string;

	// The category being renamed, which can keep its own name
	categoryId?: string;
};

// Category names can't be empty and must be unique. They're compared trimmed and ignoring the case,
// so "Cocina" and "cocina " clash.
export function getCategoryNameError({
	categories,
	categoryId,
	name,
}: GetCategoryNameErrorParams): CategoryNameError | null {
	const normalizedName = normalizeCategoryName(name);

	if (normalizedName === "") return "empty";

	const isDuplicate = categories.some(
		(category) => category.id !== categoryId && normalizeCategoryName(category.name) === normalizedName,
	);

	return isDuplicate ? "duplicate" : null;
}

type GetObjectCategoryIdParams = {
	groups: SceneGroup[];
	object: SceneObject;
};

// Effective category of an object: its own one when it's ungrouped, its group's one otherwise
export function getObjectCategoryId({ groups, object }: GetObjectCategoryIdParams): string | null {
	if (object.groupId === null) return object.categoryId;

	return groups.find((group) => group.id === object.groupId)?.categoryId ?? null;
}

type GetSelectionItemsParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	selectedObjectIds: string[];
};

type GetSelectionItemsReturn = {
	groupIds: string[];
	objectIds: string[];
};

// What a selection puts in a category: its ungrouped objects, and the groups of its grouped objects
// (once each, however many of their objects are selected), in their array order
export function getSelectionItems({
	groups,
	objects,
	selectedObjectIds,
}: GetSelectionItemsParams): GetSelectionItemsReturn {
	const selectedObjects = objects.filter((object) => selectedObjectIds.includes(object.id));
	const selectedGroupIds = new Set(selectedObjects.map((object) => object.groupId));

	return {
		groupIds: groups.filter((group) => selectedGroupIds.has(group.id)).map(({ id }) => id),
		objectIds: selectedObjects.filter((object) => object.groupId === null).map(({ id }) => id),
	};
}

// --- UTILS ---

function normalizeCategoryName(name: string): string {
	return name.trim().toLocaleLowerCase();
}
