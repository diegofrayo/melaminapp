import { useState } from "react";

type ExpandParams = {
	categoryId: string | null;
	groupId: string | null;
};

type UseObjectsListExpansionReturn = {
	isCategoryExpanded: (categoryId: string) => boolean;
	isGroupExpanded: (groupId: string) => boolean;
	toggleCategory: (categoryId: string) => void;
	toggleGroup: (groupId: string) => void;

	// Expands the given category and group, if they're collapsed
	expand: (params: ExpandParams) => void;
};

// Expanded/collapsed state of the categories and groups of the objects list. Categories start
// collapsed and groups expanded.
// NOTE: It's React state on purpose (not a store), so it's not saved and resets when the editor page
//       mounts again (reloading it or opening another project). Ids of removed items are harmless.
export function useObjectsListExpansion(): UseObjectsListExpansionReturn {
	// --- STATES & REFS ---
	const [expandedCategoryIds, setExpandedCategoryIds] = useState<ReadonlySet<string>>(() => new Set());
	const [collapsedGroupIds, setCollapsedGroupIds] = useState<ReadonlySet<string>>(() => new Set());

	// --- UTILS ---
	function isCategoryExpanded(categoryId: string): boolean {
		return expandedCategoryIds.has(categoryId);
	}

	function isGroupExpanded(groupId: string): boolean {
		return !collapsedGroupIds.has(groupId);
	}

	function toggleCategory(categoryId: string): void {
		setExpandedCategoryIds((ids) => toggleId({ id: categoryId, ids }));
	}

	function toggleGroup(groupId: string): void {
		setCollapsedGroupIds((ids) => toggleId({ id: groupId, ids }));
	}

	// NOTE: Only updates the state when something changes, so it can be called while rendering
	function expand({ categoryId, groupId }: ExpandParams): void {
		if (categoryId !== null && !expandedCategoryIds.has(categoryId)) {
			setExpandedCategoryIds(new Set([...expandedCategoryIds, categoryId]));
		}

		if (groupId !== null && collapsedGroupIds.has(groupId)) {
			setCollapsedGroupIds(toggleId({ id: groupId, ids: collapsedGroupIds }));
		}
	}

	return { expand, isCategoryExpanded, isGroupExpanded, toggleCategory, toggleGroup };
}

// --- UTILS ---

type ToggleIdParams = {
	id: string;
	ids: ReadonlySet<string>;
};

function toggleId({ id, ids }: ToggleIdParams): ReadonlySet<string> {
	const newIds = new Set(ids);

	if (newIds.has(id)) {
		newIds.delete(id);
	} else {
		newIds.add(id);
	}

	return newIds;
}
