// Drag state shared by every draggable row and drop target of the objects list
// (`use-sortable-list-item.ts`, `use-list-drop-zone.ts`)

export type DraggedListItem = {
	id: string;

	// List the item belongs to (see `objects-list-ids.ts`)
	listId: string;

	// The row is part of a selection of 2 or more items (see `getSelectionItems`), so the whole
	// selection is dragged: it's only dropped into a category or the root, never next to a row
	isSelectionDrag: boolean;
};

export type ListDropTarget = {
	// Hides the drop feedback (indicator or highlight) of the target
	clear: () => void;
};

// NOTE: Browsers only let read the dragged data on drop, but it's needed while dragging to know
//       where the item can be dropped. Only one item is dragged at a time, so a variable is enough.
let draggedItem: DraggedListItem | null = null;

// NOTE: Drop targets are nested (a category contains groups, which contain objects), and the
//       `dragleave` of the parent doesn't fire when the pointer moves to one of its children. Only
//       the target that last accepted the drag shows its feedback, so the previous one is cleared.
let activeDropTarget: ListDropTarget | null = null;

export const listDragState = {
	getDraggedItem(): DraggedListItem | null {
		return draggedItem;
	},

	startDrag(item: DraggedListItem): void {
		draggedItem = item;
	},

	// NOTE: Also called on drop, because an item moved to another container is mounted again, and
	//       the `dragend` of its removed element never reaches React
	endDrag(): void {
		draggedItem = null;
		activeDropTarget?.clear();
		activeDropTarget = null;
	},

	activateDropTarget(target: ListDropTarget): void {
		if (activeDropTarget !== target) activeDropTarget?.clear();
		activeDropTarget = target;
	},

	deactivateDropTarget(target: ListDropTarget): void {
		target.clear();
		if (activeDropTarget === target) activeDropTarget = null;
	},
};
