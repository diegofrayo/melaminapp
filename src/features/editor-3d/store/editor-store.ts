import { create } from "zustand";

import type { SceneGroup, SceneObject } from "../objects/scene-object.types";

type EditorState = {
	groups: SceneGroup[];
	objects: SceneObject[];
	selectedObjectIds: string[];
};

// NOTE: Only the editor API (`api/`) should read from or write to this store directly
export const useEditorStore = create<EditorState>()(() => ({
	groups: [],
	objects: [],
	selectedObjectIds: [],
}));
