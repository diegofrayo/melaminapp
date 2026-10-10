import { create } from "zustand";

import type { SceneObject } from "../objects/scene-object.types";

type EditorState = {
	objects: SceneObject[];
	selectedObjectId: string | null;
};

// NOTE: Only `api.ts` should read from or write to this store directly
export const useEditorStore = create<EditorState>()(() => ({
	objects: [],
	selectedObjectId: null,
}));
