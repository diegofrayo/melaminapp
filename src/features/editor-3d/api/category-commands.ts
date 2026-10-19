import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { getCategoryNameError, getSelectionItems } from "./category-utils";
import { moveItem, type MoveInListParams } from "./list-order-commands";

export type MoveItemToCategoryParams = {
	itemId: string;
	itemKind: "group" | "object";

	// `null` moves the item to the root of the objects list
	categoryId: string | null;
};

// Commands that change the categories (folders) of the objects list.
// NOTE: Categories only organize the list, they have no effect on the 3D view
export const categoryCommands = {
	// Adds the category at the end. Returns its id, or `null` when the name is not valid (see
	// `getCategoryNameError`), in which case nothing changes.
	createCategory(name: string): string | null {
		const { categories } = useEditorStore.getState();

		if (getCategoryNameError({ categories, name }) !== null) return null;

		const newCategory = { id: crypto.randomUUID(), name: name.trim() };

		recordChange();
		useEditorStore.setState({ categories: [...categories, newCategory] });

		return newCategory.id;
	},

	// Does nothing when the name is not valid (see `getCategoryNameError`)
	renameCategory(categoryId: string, name: string): void {
		const { categories } = useEditorStore.getState();
		const category = categories.find(({ id }) => id === categoryId);
		const newName = name.trim();
		const isMissingOrUnchanged = category === undefined || category.name === newName;

		if (isMissingOrUnchanged || getCategoryNameError({ categories, categoryId, name }) !== null) return;

		recordChange({ coalesceKey: `rename-category:${categoryId}` });
		useEditorStore.setState({
			categories: categories.map((categoryItem) =>
				categoryItem.id === categoryId ? { ...categoryItem, name: newName } : categoryItem,
			),
		});
	},

	// The groups and objects of the category are not removed: they move to the root of the list,
	// keeping their order
	deleteCategory(categoryId: string): void {
		const { categories, groups, objects } = useEditorStore.getState();

		if (!categories.some(({ id }) => id === categoryId)) return;

		recordChange();
		useEditorStore.setState({
			categories: categories.filter(({ id }) => id !== categoryId),
			groups: groups.map((group) =>
				group.categoryId === categoryId ? { ...group, categoryId: null } : group,
			),
			objects: objects.map((object) =>
				object.categoryId === categoryId ? { ...object, categoryId: null } : object,
			),
		});
	},

	moveCategoryInList(categoryId: string, { position, targetId }: MoveInListParams): void {
		const { categories } = useEditorStore.getState();
		const newCategories = moveItem({ items: categories, itemId: categoryId, position, targetId });

		if (newCategories === categories) return;

		recordChange();
		useEditorStore.setState({ categories: newCategories });
	},

	// Moves a group or an ungrouped object into a category (or to the root), at its end. Objects that
	// belong to a group can't be moved on their own: they follow their group's category.
	moveItemToCategory({ categoryId, itemId, itemKind }: MoveItemToCategoryParams): void {
		const { categories, groups, objects } = useEditorStore.getState();
		const isValidCategory = categoryId === null || categories.some(({ id }) => id === categoryId);

		if (!isValidCategory) return;

		if (itemKind === "group") {
			const newGroups = moveToCategory({ categoryId, itemId, items: groups });

			if (newGroups === groups) return;

			recordChange();
			useEditorStore.setState({ groups: newGroups });

			return;
		}

		const object = objects.find(({ id }) => id === itemId);

		if (object === undefined || object.groupId !== null) return;

		const newObjects = moveToCategory({ categoryId, itemId, items: objects });

		if (newObjects === objects) return;

		recordChange();
		useEditorStore.setState({ objects: newObjects });
	},

	// Moves the selection items (see `getSelectionItems`) into a category (or to the root), at its
	// end, keeping their relative order, as a single undo step. Items already in the category keep
	// their position. The selection doesn't change.
	moveSelectionToCategory(categoryId: string | null): void {
		const { categories, groups, objects, selectedObjectIds } = useEditorStore.getState();
		const isValidCategory = categoryId === null || categories.some(({ id }) => id === categoryId);

		if (!isValidCategory) return;

		const { groupIds, objectIds } = getSelectionItems({ groups, objects, selectedObjectIds });
		const newGroups = moveAllToCategory({ categoryId, itemIds: groupIds, items: groups });
		const newObjects = moveAllToCategory({ categoryId, itemIds: objectIds, items: objects });

		if (newGroups === groups && newObjects === objects) return;

		recordChange();
		useEditorStore.setState({ groups: newGroups, objects: newObjects });
	},
};

// --- UTILS ---

type MoveToCategoryParams<TItem> = {
	categoryId: string | null;
	itemId: string;
	items: TItem[];
};

// Sets the category of the item and moves it to the end of the array, so it's shown last in the
// category. Returns the same array when the item is missing or already in that category.
function moveToCategory<TItem extends { categoryId: string | null; id: string }>({
	categoryId,
	itemId,
	items,
}: MoveToCategoryParams<TItem>): TItem[] {
	const item = items.find(({ id }) => id === itemId);

	if (item === undefined || item.categoryId === categoryId) return items;

	return [...items.filter(({ id }) => id !== itemId), { ...item, categoryId }];
}

type MoveAllToCategoryParams<TItem> = {
	categoryId: string | null;
	itemIds: string[];
	items: TItem[];
};

// `moveToCategory` for several items, which keep their relative order when the ids follow the array
// order. Returns the same array when none of them moves.
function moveAllToCategory<TItem extends { categoryId: string | null; id: string }>({
	categoryId,
	itemIds,
	items,
}: MoveAllToCategoryParams<TItem>): TItem[] {
	return itemIds.reduce(
		(currentItems, itemId) => moveToCategory({ categoryId, itemId, items: currentItems }),
		items,
	);
}
