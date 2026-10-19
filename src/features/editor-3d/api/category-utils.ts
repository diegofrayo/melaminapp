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

// --- UTILS ---

function normalizeCategoryName(name: string): string {
	return name.trim().toLocaleLowerCase();
}
