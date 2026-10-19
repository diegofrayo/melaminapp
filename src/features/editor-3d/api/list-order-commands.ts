import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";

export type ListDropPosition = "before" | "after";

export type MoveInListParams = {
	position: ListDropPosition;
	targetId: string;
};

// Commands that change the order of the items in the objects list. The moved item also takes the
// category of the target, so dropping it next to an item of another category (or of the root) moves
// it there. Reordering never changes the grouping: an object can only be moved next to an object of
// its own group, or next to another ungrouped object.
// NOTE: The order is only used by the list, it has no effect on the 3D view
export const listOrderCommands = {
	moveObjectInList(objectId: string, { position, targetId }: MoveInListParams): void {
		const { objects } = useEditorStore.getState();
		const object = objects.find(({ id }) => id === objectId);
		const target = objects.find(({ id }) => id === targetId);

		if (object === undefined || target === undefined || object.groupId !== target.groupId) return;

		const movedObjects = objects.map((objectItem) =>
			objectItem.id === objectId ? { ...objectItem, categoryId: target.categoryId } : objectItem,
		);
		const newObjects = moveItem({ items: movedObjects, itemId: objectId, position, targetId });

		if (newObjects === movedObjects && object.categoryId === target.categoryId) return;

		recordChange();
		useEditorStore.setState({ objects: newObjects });
	},

	moveGroupInList(groupId: string, { position, targetId }: MoveInListParams): void {
		const { groups } = useEditorStore.getState();
		const group = groups.find(({ id }) => id === groupId);
		const target = groups.find(({ id }) => id === targetId);

		if (group === undefined || target === undefined) return;

		const movedGroups = groups.map((groupItem) =>
			groupItem.id === groupId ? { ...groupItem, categoryId: target.categoryId } : groupItem,
		);
		const newGroups = moveItem({ items: movedGroups, itemId: groupId, position, targetId });

		if (newGroups === movedGroups && group.categoryId === target.categoryId) return;

		recordChange();
		useEditorStore.setState({ groups: newGroups });
	},
};

type MoveItemParams<TItem> = MoveInListParams & {
	itemId: string;
	items: TItem[];
};

// Returns the same array when the item doesn't change its place
export function moveItem<TItem extends { id: string }>({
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
