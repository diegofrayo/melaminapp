import { useMemo } from "react";

import type { ComputeMeasurementReturn } from "../core/measurement";
import type { Vector3 } from "../core/types";
import type {
	BoardSettings,
	SceneCategory,
	SceneGroup,
	SceneObject,
} from "../objects/scene-object.types";
import type { Preset } from "../presets/preset-catalog";
import { useEditorStore } from "../store/editor-store";
import { useHistoryStore } from "../store/history-store";
import {
	useInteractionStore,
	type CornerMove,
	type HoveredSourceCorner,
	type Measurement,
	type Placement,
} from "../store/interaction-store";
import { usePresetThumbnailsStore } from "../store/preset-thumbnails-store";
import { usePresetsStore } from "../store/presets-store";
import { getSelection, type Selection } from "../store/selection";
import { computeCornerMoveOffset } from "./corner-move-utils";
import { getMeasurementResult } from "./measure-utils";
import { getPlacementResult, PRESET_PLACEMENT_TYPE, type PlacementResult } from "./placement-utils";

export function useSceneObjects(): SceneObject[] {
	return useEditorStore((state) => state.objects);
}

export function useSceneCategories(): SceneCategory[] {
	return useEditorStore((state) => state.categories);
}

export function useSceneGroups(): SceneGroup[] {
	return useEditorStore((state) => state.groups);
}

// Id of the open scene (see `editorCommands.setSceneId`)
export function useSceneId(): string | null {
	return useEditorStore((state) => state.sceneId);
}

export function useSceneNotes(): string {
	return useEditorStore((state) => state.notes);
}

export function useSceneBoardSettings(): BoardSettings {
	return useEditorStore((state) => state.boardSettings);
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

// Whether the objects being dragged (moved or resized) are snapped to the given object's snap plane
// (see `SnapPlane`), e.g. a guide line
export function useIsSnapTarget(objectId: string): boolean {
	return useInteractionStore((state) =>
		state.snapGuides.some((guide) => guide.kind === "plane" && guide.objectId === objectId),
	);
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

export function useIsMeasureToolActive(): boolean {
	return useInteractionStore((state) => state.isMeasureToolActive);
}

export function useMeasurement(): Measurement | null {
	return useInteractionStore((state) => state.measurement);
}

// Snapped point under the pointer while the "Medir" tool is active (in millimeters)
export function useMeasurePointer(): Vector3 | null {
	return useInteractionStore((state) => state.measurePointer);
}

// Result of the measurement in progress (see `computeMeasurement`), `null` without a measurement or a
// pointer
export function useMeasurementResult(): ComputeMeasurementReturn | null {
	const measurement = useMeasurement();
	const pointer = useMeasurePointer();
	const axis = useInteractionStore((state) => state.measureAxis);

	return useMemo(
		() => getMeasurementResult({ axis, measurement, pointer }),
		[axis, measurement, pointer],
	);
}

// Placement mode: the object type waiting to be inserted (and the tape start), `null` while inactive
export function usePlacement(): Placement | null {
	return useInteractionStore((state) => state.placement);
}

export function useIsPlacementActive(): boolean {
	return useInteractionStore((state) => state.placement !== null);
}

export function useIsPresetPlacementActive(): boolean {
	return useInteractionStore((state) => state.placement?.type === PRESET_PLACEMENT_TYPE);
}

// Still image of the preset, `null` until it's rendered (see `PresetThumbnailsRenderer`)
export function usePresetThumbnail(presetId: string): string | null {
	return usePresetThumbnailsStore((state) => state[presetId] ?? null);
}

// The templates of the "Plantillas" library, `null` until they're loaded for the first time
export function usePresets(): Preset[] | null {
	return usePresetsStore((state) => state.presets);
}

// The next preset waiting for its still image, `null` when all of them have one
export function usePendingThumbnailPreset(): Preset | null {
	const presets = usePresets();
	const thumbnails = usePresetThumbnailsStore((state) => state);

	return useMemo(
		() => presets?.find(({ id }) => thumbnails[id] === undefined) ?? null,
		[presets, thumbnails],
	);
}

// What a click would do now in the placement in progress (see `getPlacementResult`)
export function usePlacementResult(): PlacementResult | null {
	const placement = usePlacement();
	const pointer = useInteractionStore((state) => state.placementPointer);

	return useMemo(() => getPlacementResult({ placement, pointer }), [placement, pointer]);
}
