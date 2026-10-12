import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { increasePasteCount, readClipboardContent, setClipboardContent } from "../store/clipboard";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getCopiesOffset, getWholeGroups } from "./copy-objects";
import { getObjectsByIds } from "./utils";

export const clipboardCommands = {
	// Copies the objects to the system clipboard, so they can be pasted into another project
	copyObjects(objectIds: string[]): void {
		const { groups, objects } = useEditorStore.getState();
		const sourceObjects = getObjectsByIds(objectIds);

		if (sourceObjects.length === 0) return;

		const text = setClipboardContent({
			groups: getWholeGroups({ groups, objects, sourceObjects }),
			objects: sourceObjects,
		});

		void copyToClipboard(text);
	},

	// Pastes the objects copied as text (see `copyObjects`) next to the originals (see `getCopiesOffset`);
	// each new paste goes next to the previous one. A copied group is pasted as a new group. The pasted
	// objects become the selection. Texts without objects are ignored.
	pasteObjects(text: string): void {
		const content = readClipboardContent(text);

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
