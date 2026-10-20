import { editorCommands, type MoveItemToCategoryParams } from "~/features/editor-3d";

import type { DraggedListItem } from "./list-drag-state";

// Drag and drop lists of the objects list. An item can be dropped next to the items of its own list,
// so all the groups share a list and all the ungrouped objects share another one, wherever they are
// (in a category or at the root): dropping next to an item of another category moves it there. The
// objects of a group use the group id as their list, so they're only reordered within their group.
export const OBJECTS_LIST_IDS = {
	categories: "categories",
	groups: "groups",
	ungroupedObjects: "ungrouped-objects",
};

// Lists whose items can be dropped into a category or into the root of the list
export const CATEGORIZABLE_LIST_IDS = [OBJECTS_LIST_IDS.groups, OBJECTS_LIST_IDS.ungroupedObjects];

type MoveDraggedItemToCategoryParams = {
	categoryId: MoveItemToCategoryParams["categoryId"];
	draggedItem: DraggedListItem;
};

// Moves a dragged group or ungrouped object, or the whole selection for a selection drag, into a
// category (or to the root when `categoryId` is `null`)
export function moveDraggedItemToCategory({
	categoryId,
	draggedItem,
}: MoveDraggedItemToCategoryParams): void {
	if (draggedItem.isSelectionDrag) {
		editorCommands.moveSelectionToCategory(categoryId);
		return;
	}

	const itemKind = getItemKind(draggedItem.listId);

	if (itemKind === null) return;

	editorCommands.moveItemToCategory({ categoryId, itemId: draggedItem.id, itemKind });
}

// --- UTILS ---

function getItemKind(listId: string): MoveItemToCategoryParams["itemKind"] | null {
	if (listId === OBJECTS_LIST_IDS.groups) return "group";
	if (listId === OBJECTS_LIST_IDS.ungroupedObjects) return "object";

	return null;
}
