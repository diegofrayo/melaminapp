import { useState } from "react";

import { listDragState, type DraggedListItem, type ListDropTarget } from "../utils/list-drag-state";

type UseListDropZoneParams = {
	// Lists whose items can be dropped into the zone
	acceptedListIds: string[];

	// Selection drags (see `DraggedListItem`) are accepted whatever their list
	acceptsSelectionDrags: boolean;

	onDrop: (draggedItem: DraggedListItem) => void;
};

type UseListDropZoneReturn = {
	// The dragged item is over the zone and can be dropped into it
	isActive: boolean;

	// Spread on the element that receives the dragged items
	dropZoneProps: {
		onDragLeave: (event: React.DragEvent<HTMLElement>) => void;
		onDragOver: (event: React.DragEvent<HTMLElement>) => void;
		onDrop: (event: React.DragEvent<HTMLElement>) => void;
	};
};

// Drop "into" an element of the objects list (e.g. a category, or the root of the list), as opposed
// to dropping before/after an item (`use-sortable-list-item.ts`). Drags that an inner item already
// handled don't reach the zone, because the items stop their propagation.
export function useListDropZone({
	acceptedListIds,
	acceptsSelectionDrags,
	onDrop,
}: UseListDropZoneParams): UseListDropZoneReturn {
	// --- STATES & REFS ---
	const [isActive, setIsActive] = useState(false);
	const [dropTarget] = useState<ListDropTarget>(() => ({
		clear(): void {
			setIsActive(false);
		},
	}));

	// --- HANDLERS ---
	function handleDragOver(event: React.DragEvent<HTMLElement>): void {
		if (getAcceptedDraggedItem() === null) return;

		event.preventDefault();
		event.stopPropagation();
		event.dataTransfer.dropEffect = "move";
		listDragState.activateDropTarget(dropTarget);
		setIsActive(true);
	}

	function handleDragLeave(event: React.DragEvent<HTMLElement>): void {
		if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;

		listDragState.deactivateDropTarget(dropTarget);
	}

	function handleDrop(event: React.DragEvent<HTMLElement>): void {
		const draggedItem = getAcceptedDraggedItem();

		if (draggedItem === null) return;

		event.preventDefault();
		event.stopPropagation();
		listDragState.endDrag();
		onDrop(draggedItem);
	}

	// --- UTILS ---
	function getAcceptedDraggedItem(): DraggedListItem | null {
		const draggedItem = listDragState.getDraggedItem();

		if (draggedItem === null) return null;

		const isAccepted = draggedItem.isSelectionDrag
			? acceptsSelectionDrags
			: acceptedListIds.includes(draggedItem.listId);

		return isAccepted ? draggedItem : null;
	}

	return {
		isActive,
		dropZoneProps: { onDragLeave: handleDragLeave, onDragOver: handleDragOver, onDrop: handleDrop },
	};
}
