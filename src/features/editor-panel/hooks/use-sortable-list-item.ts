import { useState } from "react";

import { editorQueries, getSelectionItems, type ListDropPosition } from "~/features/editor-3d";

import { listDragState, type DraggedListItem, type ListDropTarget } from "../utils/list-drag-state";
import { useListDropZone } from "./use-list-drop-zone";

type UseSortableListItemParams = {
	id: string;

	// Items can only be dropped next to items of the same list (e.g. the objects of the same group)
	listId: string;

	onMove: (draggedId: string, position: ListDropPosition) => void;

	// Optional: the row is a selected object, or a group with a selected object. Dragging it drags the
	// whole selection when it has 2 or more items (see `DraggedListItem`).
	isPartOfSelection?: boolean;

	// Optional: items of other lists that can be dropped into this one (e.g. groups and objects
	// dropped into a category), when no inner item handled the drag
	dropInto?: {
		acceptedListIds: string[];
		onDrop: (draggedItem: DraggedListItem) => void;
	};
};

type UseSortableListItemReturn = {
	dropPosition: ListDropPosition | null;
	isDragged: boolean;
	isDropIntoTarget: boolean;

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
	dropInto,
	id,
	isPartOfSelection = false,
	listId,
	onMove,
}: UseSortableListItemParams): UseSortableListItemReturn {
	// --- HOOKS ---
	const dropZone = useListDropZone({
		acceptedListIds: dropInto?.acceptedListIds ?? [],
		acceptsSelectionDrags: dropInto !== undefined,
		onDrop: handleDropInto,
	});

	// --- STATES & REFS ---
	const [isDragged, setIsDragged] = useState(false);
	const [dropPosition, setDropPosition] = useState<ListDropPosition | null>(null);
	const [dropTarget] = useState<ListDropTarget>(() => ({
		clear(): void {
			setDropPosition(null);
		},
	}));

	// --- HANDLERS ---
	function handleDragStart(event: React.DragEvent<HTMLElement>): void {
		const row = event.currentTarget.closest<HTMLElement>("[data-list-item-id]");

		listDragState.startDrag({
			id,
			isSelectionDrag: isPartOfSelection && hasMultipleSelectionItems(),
			listId,
		});
		event.dataTransfer.effectAllowed = "move";
		// NOTE: Firefox doesn't start the drag without data
		event.dataTransfer.setData("text/plain", id);
		if (row) event.dataTransfer.setDragImage(row, 0, row.offsetHeight / 2);
		setIsDragged(true);
	}

	function handleDragEnd(): void {
		listDragState.endDrag();
		setIsDragged(false);
	}

	// NOTE: Not accepted drags (including every selection drag) are not handled, so they bubble up
	//       to the parent item (e.g. a group dragged over the objects of another group is dropped
	//       next to that group, and a group dragged over the header of a category is dropped into it)
	function handleDragOver(event: React.DragEvent<HTMLElement>): void {
		if (!canDrop()) {
			dropZone.dropZoneProps.onDragOver(event);
			return;
		}

		event.preventDefault();
		event.stopPropagation();
		event.dataTransfer.dropEffect = "move";
		listDragState.activateDropTarget(dropTarget);
		setDropPosition(getDropPosition(event));
	}

	function handleDragLeave(event: React.DragEvent<HTMLElement>): void {
		dropZone.dropZoneProps.onDragLeave(event);

		if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;

		listDragState.deactivateDropTarget(dropTarget);
	}

	function handleDrop(event: React.DragEvent<HTMLElement>): void {
		const draggedItem = listDragState.getDraggedItem();

		if (!canDrop() || draggedItem === null) {
			dropZone.dropZoneProps.onDrop(event);
			return;
		}

		event.preventDefault();
		event.stopPropagation();
		listDragState.endDrag();
		onMove(draggedItem.id, getDropPosition(event));
	}

	function handleDropInto(draggedItem: DraggedListItem): void {
		dropInto?.onDrop(draggedItem);
	}

	// --- UTILS ---
	function canDrop(): boolean {
		const draggedItem = listDragState.getDraggedItem();

		return (
			draggedItem !== null &&
			!draggedItem.isSelectionDrag &&
			draggedItem.listId === listId &&
			draggedItem.id !== id
		);
	}

	return {
		dropPosition,
		isDragged,
		isDropIntoTarget: dropZone.isActive,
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

function hasMultipleSelectionItems(): boolean {
	const { groups, objects } = editorQueries.getSceneDocument();
	const selectedObjectIds = editorQueries.getSelectedObjectIds();
	const { groupIds, objectIds } = getSelectionItems({ groups, objects, selectedObjectIds });

	return groupIds.length + objectIds.length >= 2;
}
