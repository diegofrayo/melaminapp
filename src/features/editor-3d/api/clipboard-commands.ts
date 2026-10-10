import { getClipboardContent, increasePasteCount, setClipboardContent } from "../store/clipboard";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getCopiesOffset, getWholeGroups } from "./copy-objects";
import { getObjectsByIds } from "./utils";

export const clipboardCommands = {
	copyObjects(objectIds: string[]): void {
		const { groups, objects } = useEditorStore.getState();
		const sourceObjects = getObjectsByIds(objectIds);

		if (sourceObjects.length === 0) return;

		setClipboardContent({
			groups: getWholeGroups({ groups, objects, sourceObjects }),
			objects: sourceObjects,
		});
	},

	// Pastes the copied objects next to the originals (see `getCopiesOffset`); each new paste goes next
	// to the previous one. A copied group is pasted as a new group. The pasted objects become the selection.
	pasteObjects(): void {
		const content = getClipboardContent();

		if (content === null) return;

		const { groups, objects } = useEditorStore.getState();
		const { newGroups, newObjects } = createObjectCopies({
			offset: getCopiesOffset({ copyIndex: content.pasteCount, objects: content.objects }),
			sourceGroups: content.groups,
			sourceObjects: content.objects,
			usedGroupNames: groups.map(({ name }) => name),
			usedObjectNames: objects.map(({ name }) => name),
		});

		increasePasteCount();
		recordChange();
		useEditorStore.setState({
			groups: [...groups, ...newGroups],
			objects: [...objects, ...newObjects],
			selectedObjectIds: newObjects.map(({ id }) => id),
		});
	},
};
