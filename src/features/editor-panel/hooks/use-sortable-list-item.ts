import { useState } from "react";

import type { ListDropPosition } from "~/features/editor-3d";

type DraggedItem = {
	id: string;
	listId: string;
};

// NOTE: Browsers only let read the dragged data on drop, but it's needed while dragging to know
//       where the item can be dropped. Only one item is dragged at a time, so a variable is enough.
let draggedItem: DraggedItem | null = null;

type UseSortableListItemParams = {
	id: string;

	// Items can only be dropped next to items of the same list (e.g. the objects of the same group)
	listId: string;

	onMove: (draggedId: string, position: ListDropPosition) => void;
};

type UseSortableListItemReturn = {
	dropPosition: ListDropPosition | null;
	isDragged: boolean;

	// Spread on the element used to drag the item (its handle)
	dragHandleProps: {
		draggable: true;
		onDragEnd: () => void;
		onDragStart: (event: React.DragEvent<HTMLElement>) => void;
	};

	// Spread on the element that receives the dragged items, usually the whole item
	dropTargetProps: {
		onDragLeave: (event: React.DragEvent<HTMLElement>) => void;
		onDragOver: (event: React.DragEvent<HTMLElement>) => void;
		onDrop: (event: React.DragEvent<HTMLElement>) => void;
	};
};

// Drag and drop to reorder the items of a list, using the native HTML drag and drop API
export function useSortableListItem({
	id,
	listId,
	onMove,
}: UseSortableListItemParams): UseSortableListItemReturn {
	// --- STATES & REFS ---
	const [isDragged, setIsDragged] = useState(false);
	const [dropPosition, setDropPosition] = useState<ListDropPosition | null>(null);

	// --- HANDLERS ---
	function handleDragStart(event: React.DragEvent<HTMLElement>): void {
		const row = event.currentTarget.closest<HTMLElement>("[data-list-item-id]");

		draggedItem = { id, listId };
		event.dataTransfer.effectAllowed = "move";
		// NOTE: Firefox doesn't start the drag without data
		event.dataTransfer.setData("text/plain", id);
		if (row) event.dataTransfer.setDragImage(row, 0, row.offsetHeight / 2);
		setIsDragged(true);
	}

	function handleDragEnd(): void {
		draggedItem = null;
		setIsDragged(false);
	}

	// NOTE: Not accepted drags are not handled, so they bubble up to the parent item (e.g. a group
	//       dragged over the objects of another group is dropped next to that group)
	function handleDragOver(event: React.DragEvent<HTMLElement>): void {
		if (!canDrop()) return;

		event.preventDefault();
		event.stopPropagation();
		event.dataTransfer.dropEffect = "move";
		setDropPosition(getDropPosition(event));
	}

	function handleDragLeave(event: React.DragEvent<HTMLElement>): void {
		if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;

		setDropPosition(null);
	}

	function handleDrop(event: React.DragEvent<HTMLElement>): void {
		if (!canDrop() || draggedItem === null) return;

		event.preventDefault();
		event.stopPropagation();
		onMove(draggedItem.id, getDropPosition(event));
		setDropPosition(null);
	}

	// --- UTILS ---
	function canDrop(): boolean {
		return draggedItem !== null && draggedItem.listId === listId && draggedItem.id !== id;
	}

	return {
		dropPosition,
		isDragged,
		dragHandleProps: { draggable: true, onDragEnd: handleDragEnd, onDragStart: handleDragStart },
		dropTargetProps: { onDragLeave: handleDragLeave, onDragOver: handleDragOver, onDrop: handleDrop },
	};
}

// --- UTILS ---

// The upper half of the item drops before it, the lower half after it
function getDropPosition(event: React.DragEvent<HTMLElement>): ListDropPosition {
	const { top, height } = event.currentTarget.getBoundingClientRect();

	return event.clientY < top + height / 2 ? "before" : "after";
}
