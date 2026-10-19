import { parseSceneFile } from "../objects/scene-file";
import type { SceneDocument } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import {
	beginTransaction,
	clearHistory,
	endTransaction,
	recordChange,
	redo,
	undo,
} from "../store/history-store";

export const sceneCommands = {
	undo,
	redo,

	// Groups all the changes made until `endTransaction` into a single undo step
	beginTransaction,
	endTransaction,

	// Identifies the open scene (e.g. with the project id), so pasting objects copied from another
	// scene puts them at the root of the objects list instead of in their categories. It's not an undo step.
	setSceneId(sceneId: string): void {
		useEditorStore.setState({ sceneId });
	},

	// Replaces the scene without an undo step, e.g. when restoring the autosaved scene on startup
	restoreScene({ categories, groups, objects }: SceneDocument): void {
		clearHistory();
		useEditorStore.setState({ categories, groups, objects, selectedObjectIds: [] });
	},

	// Throws an error if the content is not a valid scene file. Importing can be undone.
	importSceneFile(content: string): void {
		const { categories, groups, objects } = parseSceneFile(content);

		recordChange();
		useEditorStore.setState({ categories, groups, objects, selectedObjectIds: [] });
	},

	// Removes every object. It can be undone.
	clearScene(): void {
		recordChange();
		useEditorStore.setState({ categories: [], groups: [], objects: [], selectedObjectIds: [] });
	},
};
