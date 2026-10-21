import { useMemo } from "react";

import type { Vector3 } from "../core/types";
import type { SceneCategory, SceneGroup, SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { useHistoryStore } from "../store/history-store";
import {
	useInteractionStore,
	type CornerMove,
	type HoveredSourceCorner,
} from "../store/interaction-store";
import { getSelection, type Selection } from "../store/selection";
import { computeCornerMoveOffset } from "./corner-move-utils";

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

export function useHoveredSourceCorner(): HoveredSourceCorner | null {
	return useInteractionStore((state) => state.hoveredSourceCorner);
}

export function useIsCornerMoveActive(): boolean {
	return useInteractionStore((state) => state.cornerMove !== null);
}

export function useCornerMove(): CornerMove | null {
	return useInteractionStore((state) => state.cornerMove);
}

// Offset the corner move in progress applies to the selection, `null` without a target
export function useCornerMoveOffset(): Vector3 | null {
	const cornerMove = useCornerMove();
	const objects = useSceneObjects();

	return useMemo(() => computeCornerMoveOffset({ cornerMove, objects }), [cornerMove, objects]);
}
