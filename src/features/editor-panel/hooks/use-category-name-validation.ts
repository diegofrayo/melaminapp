import { useIntlayer } from "next-intlayer";

import { editorQueries, type CategoryNameError } from "~/features/editor-3d";

type ValidateCategoryNameParams = {
	name: string;

	// The category being renamed, which can keep its own name
	categoryId?: string;
};

type ValidateCategoryName = (params: ValidateCategoryNameParams) => string | null;

// Returns a function that checks a category name (not empty, not used by another category) and
// returns the error message to show, or `null` when the name is valid
export function useCategoryNameValidation(): ValidateCategoryName {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- UTILS ---
	function validateCategoryName(params: ValidateCategoryNameParams): string | null {
		const error = editorQueries.getCategoryNameError(params);

		if (error === null) return null;

		const messages: Record<CategoryNameError, string> = {
			duplicate: content.categories.nameErrors.duplicate.value,
			empty: content.categories.nameErrors.empty.value,
		};

		return messages[error];
	}

	return validateCategoryName;
}
