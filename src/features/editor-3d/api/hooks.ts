import type { SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { useHistoryStore } from "../store/history-store";

export function useSceneObjects(): SceneObject[] {
	return useEditorStore((state) => state.objects);
}

export function useSelectedObjectId(): string | null {
	return useEditorStore((state) => state.selectedObjectId);
}

export function useSelectedObject(): SceneObject | null {
	return useEditorStore(
		(state) => state.objects.find((object) => object.id === state.selectedObjectId) ?? null,
	);
}

export function useCanUndo(): boolean {
	return useHistoryStore((state) => state.past.length > 0);
}

export function useCanRedo(): boolean {
	return useHistoryStore((state) => state.future.length > 0);
}
