import { DEFAULT_BOARD_SETTINGS } from "../objects/board-settings";
import { parseSceneFile } from "../objects/scene-file";
import type { BoardSettings, SceneDocument } from "../objects/scene-object.types";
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
	restoreScene({ categories, groups, objects, notes, boardSettings }: SceneDocument): void {
		clearHistory();
		useEditorStore.setState({
			categories,
			groups,
			objects,
			notes,
			boardSettings,
			selectedObjectIds: [],
		});
	},

	// Throws an error if the content is not a valid scene file. Importing can be undone, but the notes
	// and the board settings (replaced by the file's ones) are not part of the undo history.
	importSceneFile(content: string): void {
		const { categories, groups, objects, notes, boardSettings } = parseSceneFile(content);

		recordChange();
		useEditorStore.setState({
			categories,
			groups,
			objects,
			notes,
			boardSettings,
			selectedObjectIds: [],
		});
	},

	// Removes every object and the notes, and resets the board settings. Removing the objects can be
	// undone, the rest can't.
	clearScene(): void {
		recordChange();
		useEditorStore.setState({
			categories: [],
			groups: [],
			objects: [],
			notes: "",
			boardSettings: DEFAULT_BOARD_SETTINGS,
			selectedObjectIds: [],
		});
	},

	// Replaces the project notes. It's not an undo step.
	setNotes(notes: string): void {
		useEditorStore.setState({ notes });
	},

	// Changes the stock boards of the "Tableros" modal (size and saw kerf). It's not an undo step.
	setBoardSettings(settings: Partial<BoardSettings>): void {
		useEditorStore.setState((state) => ({ boardSettings: { ...state.boardSettings, ...settings } }));
	},
};
