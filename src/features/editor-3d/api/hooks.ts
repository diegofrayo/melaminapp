import { useMemo } from "react";

import type { SceneCategory, SceneGroup, SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { useHistoryStore } from "../store/history-store";
import { useInteractionStore } from "../store/interaction-store";
import { getSelection, type Selection } from "../store/selection";

export function useSceneObjects(): SceneObject[] {
	return useEditorStore((state) => state.objects);
}

export function useSceneCategories(): SceneCategory[] {
	return useEditorStore((state) => state.categories);
}

export function useSceneGroups(): SceneGroup[] {
	return useEditorStore((state) => state.groups);
}

export function useSelectedObjectIds(): string[] {
	return useEditorStore((state) => state.selectedObjectIds);
}

export function useSelection(): Selection {
	const groups = useSceneGroups();
	const objects = useSceneObjects();
	const selectedObjectIds = useSelectedObjectIds();

	return useMemo(
		() => getSelection({ groups, objects, selectedObjectIds }),
		[groups, objects, selectedObjectIds],
	);
}

export function useCanUndo(): boolean {
	return useHistoryStore((state) => state.past.length > 0);
}

export function useCanRedo(): boolean {
	return useHistoryStore((state) => state.future.length > 0);
}

export function useIsBoxSelectionActive(): boolean {
	return useInteractionStore((state) => state.isBoxSelectionActive);
}

export function useIsMovingModeActive(): boolean {
	return useInteractionStore((state) => state.isMovingModeActive);
}

export function useRenamingObjectId(): string | null {
	return useInteractionStore((state) => state.renamingObjectId);
}
