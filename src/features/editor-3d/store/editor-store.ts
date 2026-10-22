import { create } from "zustand";

import type { SceneCategory, SceneGroup, SceneObject } from "../objects/scene-object.types";

type EditorState = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
	selectedObjectIds: string[];

	// Free text about the project. It's saved and exported with the scene, but it's not part of the
	// undo history.
	notes: string;

	// Id of the open scene (the project id), to know if the clipboard content was copied from it.
	// NOTE: It's not part of the scene document, so it's not saved, exported nor undone
	sceneId: string | null;
};

// NOTE: Only the editor API (`api/`) should read from or write to this store directly
export const useEditorStore = create<EditorState>()(() => ({
	categories: [],
	groups: [],
	objects: [],
	selectedObjectIds: [],
	notes: "",
	sceneId: null,
}));
