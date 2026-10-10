import { SPAWN_GAP_MM } from "../core/placement";
import { getClipboardContent, increasePasteCount, setClipboardContent } from "../store/clipboard";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getWholeGroups } from "./copy-objects";
import { getObjectsBox, getObjectsByIds } from "./utils";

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

	// Pastes the copied objects to the right of the originals; each new paste goes next to the previous
	// one. A copied group is pasted as a new group. The pasted objects become the selection.
	pasteObjects(): void {
		const content = getClipboardContent();

		if (content === null) return;

		const { groups, objects } = useEditorStore.getState();
		const box = getObjectsBox(content.objects);
		const { newGroups, newObjects } = createObjectCopies({
			offset: { x: (box.max.x - box.min.x + SPAWN_GAP_MM) * (content.pasteCount + 1), y: 0, z: 0 },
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
