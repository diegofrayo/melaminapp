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
	restoreScene({ categories, groups, objects, notes }: SceneDocument): void {
		clearHistory();
		useEditorStore.setState({ categories, groups, objects, notes, selectedObjectIds: [] });
	},

	// Throws an error if the content is not a valid scene file. Importing can be undone, but the notes
	// (replaced by the file's ones) are not part of the undo history.
	importSceneFile(content: string): void {
		const { categories, groups, objects, notes } = parseSceneFile(content);

		recordChange();
		useEditorStore.setState({ categories, groups, objects, notes, selectedObjectIds: [] });
	},

	// Removes every object and the notes. Removing the objects can be undone, the notes can't.
	clearScene(): void {
		recordChange();
		useEditorStore.setState({
			categories: [],
			groups: [],
			objects: [],
			notes: "",
			selectedObjectIds: [],
		});
	},

	// Replaces the project notes. It's not an undo step.
	setNotes(notes: string): void {
		useEditorStore.setState({ notes });
	},
};
