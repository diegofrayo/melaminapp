import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { isGuideObject } from "../objects/registry";
import { increasePasteCount, readClipboardContent, setClipboardContent } from "../store/clipboard";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { createObjectCopies, getCopiesOffset, getCopySources } from "./copy-objects";
import { excludeGuideIds, getObjectsByIds } from "./utils";

export const clipboardCommands = {
	// Copies the objects to the system clipboard, so they can be pasted into another project. Guides are
	// never copied (see `excludeGuideIds`)
	copyObjects(objectIds: string[]): void {
		const { categories, groups, objects, sceneId } = useEditorStore.getState();
		const selectedObjects = getObjectsByIds(excludeGuideIds(objectIds));

		if (selectedObjects.length === 0) return;

		const { sourceGroups, sourceObjects } = getCopySources({
			groups,
			objects,
			sourceObjects: selectedObjects,
		});
		// NOTE: The categories are only included so `parseSceneFile` (used when the text is pasted in
		//       another tab or after a reload) keeps the `categoryId`s. Pasting never creates categories.
		const usedCategoryIds = [...sourceGroups, ...sourceObjects].map(({ categoryId }) => categoryId);
		const text = setClipboardContent({
			document: {
				categories: categories.filter(({ id }) => usedCategoryIds.includes(id)),
				groups: sourceGroups,
				objects: sourceObjects,
			},
			sourceSceneId: sceneId,
		});

		void copyToClipboard(text);
	},

	// Pastes the objects copied as text (see `copyObjects`) next to the originals (see `getCopiesOffset`);
	// each new paste goes next to the previous one. A copied group is pasted as a new group. The pasted
	// objects become the selection. Texts without objects (other than guides, which are never pasted) are
	// ignored.
	// The copies keep their categories only when they come from this same scene (also from another tab
	// or after a reload); the ones copied from another project go to the root of the objects list.
	pasteObjects(text: string): void {
		const content = readClipboardContent(text);

		const sourceObjects = content?.objects.filter((object) => !isGuideObject(object)) ?? [];

		if (content === null || sourceObjects.length === 0) return;

		const { categories, groups, objects, sceneId } = useEditorStore.getState();
		const isFromThisScene = content.sourceSceneId !== null && content.sourceSceneId === sceneId;
		const { newGroups, newObjects } = createObjectCopies({
			offset: getCopiesOffset({ copyIndex: content.pasteCount, objects: sourceObjects }),
			sourceGroups: content.groups,
			sourceObjects,
			targetCategoryIds: isFromThisScene ? categories.map(({ id }) => id) : [],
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
