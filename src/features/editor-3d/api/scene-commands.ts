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

	// Replaces the scene without an undo step, e.g. when restoring the autosaved scene on startup
	restoreScene({ groups, objects }: SceneDocument): void {
		clearHistory();
		useEditorStore.setState({ groups, objects, selectedObjectIds: [] });
	},

	// Throws an error if the content is not a valid scene file. Importing can be undone.
	importSceneFile(content: string): void {
		const { groups, objects } = parseSceneFile(content);

		recordChange();
		useEditorStore.setState({ groups, objects, selectedObjectIds: [] });
	},

	// Removes every object. It can be undone.
	clearScene(): void {
		recordChange();
		useEditorStore.setState({ groups: [], objects: [], selectedObjectIds: [] });
	},
};
