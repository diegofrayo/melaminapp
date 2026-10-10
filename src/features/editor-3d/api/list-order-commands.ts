import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";

export type ListDropPosition = "before" | "after";

type MoveInListParams = {
	position: ListDropPosition;
	targetId: string;
};

// Commands that change the order of the items in the objects list.
// NOTE: The order is only used by the list, it has no effect on the 3D view
export const listOrderCommands = {
	moveObjectInList(objectId: string, { position, targetId }: MoveInListParams): void {
		const { objects } = useEditorStore.getState();
		const newObjects = moveItem({ items: objects, itemId: objectId, position, targetId });

		if (newObjects === objects) return;

		recordChange();
		useEditorStore.setState({ objects: newObjects });
	},

	moveGroupInList(groupId: string, { position, targetId }: MoveInListParams): void {
		const { groups } = useEditorStore.getState();
		const newGroups = moveItem({ items: groups, itemId: groupId, position, targetId });

		if (newGroups === groups) return;

		recordChange();
		useEditorStore.setState({ groups: newGroups });
	},
};

// --- UTILS ---

type MoveItemParams<TItem> = MoveInListParams & {
	itemId: string;
	items: TItem[];
};

// Returns the same array when the item doesn't change its place
function moveItem<TItem extends { id: string }>({
	itemId,
	items,
	position,
	targetId,
}: MoveItemParams<TItem>): TItem[] {
	const item = items.find(({ id }) => id === itemId);
	if (item === undefined || itemId === targetId) return items;

	const remainingItems = items.filter(({ id }) => id !== itemId);
	const targetIndex = remainingItems.findIndex(({ id }) => id === targetId);
	if (targetIndex === -1) return items;

	const newItems = remainingItems.toSpliced(targetIndex + (position === "after" ? 1 : 0), 0, item);
	const hasChanged = newItems.some((newItem, index) => newItem !== items[index]);

	return hasChanged ? newItems : items;
}
