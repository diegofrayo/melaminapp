import type { MeasurementAxis } from "../core/measurement";
import type { SnapPlane } from "../core/object-snapping";
import type { AxisAlignedBox, Vector3 } from "../core/types";
import { getGuideLineSnapPlane } from "../objects/guide-line/guide-line.utils";
import { getObjectBox, isGuideObject } from "../objects/registry";
import { serializeSceneFile } from "../objects/scene-file";
import type { SceneDocument, SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import {
	useInteractionStore,
	type CornerMove,
	type HoveredSourceCorner,
	type Measurement,
	type Placement,
	type PlacementPointer,
} from "../store/interaction-store";
import { getCategoryNameError, type CategoryNameError } from "./category-utils";
import { computeCornerMoveOffset } from "./corner-move-utils";

type GetCategoryNameErrorParams = {
	name: string;

	// The category being renamed, which can keep its own name
	categoryId?: string;
};

type GetObjectBoxesParams = {
	excludeObjectIds: string[];
};

export const editorQueries = {
	// Boxes of the visible objects, to snap to them or to place objects next to them. Guides have no box
	// (see `ObjectDefinition.isGuide`)
	getObjectBoxes({ excludeObjectIds }: GetObjectBoxesParams): AxisAlignedBox[] {
		return useEditorStore
			.getState()
			.objects.filter(
				(object) => !object.isHidden && !isGuideObject(object) && !excludeObjectIds.includes(object.id),
			)
			.map(getObjectBox);
	},

	// Planes of the visible guide lines, which dragged objects and resize handles snap to
	getGuideSnapPlanes(): SnapPlane[] {
		return useEditorStore
			.getState()
			.objects.flatMap((object) =>
				object.type === "guide-line" && !object.isHidden ? [getGuideLineSnapPlane(object)] : [],
			);
	},

	getObjects({ objectIds }: { objectIds: string[] }): SceneObject[] {
		return useEditorStore.getState().objects.filter((object) => objectIds.includes(object.id));
	},

	getVisibleObjects(): SceneObject[] {
		return useEditorStore.getState().objects.filter((object) => !object.isHidden);
	},

	getSelectedObjectIds(): string[] {
		return useEditorStore.getState().selectedObjectIds;
	},

	// `null` when the name can be used for a new category, or to rename the given one
	getCategoryNameError(params: GetCategoryNameErrorParams): CategoryNameError | null {
		const { categories } = useEditorStore.getState();

		return getCategoryNameError({ ...params, categories });
	},

	isMovingModeActive(): boolean {
		return useInteractionStore.getState().isMovingModeActive;
	},

	getHoveredSourceCorner(): HoveredSourceCorner | null {
		return useInteractionStore.getState().hoveredSourceCorner;
	},

	getCornerMove(): CornerMove | null {
		return useInteractionStore.getState().cornerMove;
	},

	isCornerMoveActive(): boolean {
		return useInteractionStore.getState().cornerMove !== null;
	},

	// Offset the corner move in progress applies to the selection (see `computeCornerMoveOffset`)
	getCornerMoveOffset(): Vector3 | null {
		return computeCornerMoveOffset({
			cornerMove: useInteractionStore.getState().cornerMove,
			objects: useEditorStore.getState().objects,
		});
	},

	isMeasureToolActive(): boolean {
		return useInteractionStore.getState().isMeasureToolActive;
	},

	getMeasurement(): Measurement | null {
		return useInteractionStore.getState().measurement;
	},

	getMeasurePointer(): Vector3 | null {
		return useInteractionStore.getState().measurePointer;
	},

	getMeasureAxis(): MeasurementAxis | null {
		return useInteractionStore.getState().measureAxis;
	},

	getPlacement(): Placement | null {
		return useInteractionStore.getState().placement;
	},

	isPlacementActive(): boolean {
		return useInteractionStore.getState().placement !== null;
	},

	getPlacementPointer(): PlacementPointer | null {
		return useInteractionStore.getState().placementPointer;
	},

	getSceneDocument(): SceneDocument {
		const { categories, groups, objects, notes, boardSettings } = useEditorStore.getState();

		return { categories, groups, objects, notes, boardSettings };
	},

	exportSceneFile(): string {
		return serializeSceneFile(editorQueries.getSceneDocument());
	},

	// Calls the listener every time the scene document changes. Returns the unsubscribe function.
	subscribeToScene(listener: (document: SceneDocument) => void): () => void {
		return useEditorStore.subscribe((state, previousState) => {
			const hasChanged =
				state.objects !== previousState.objects ||
				state.groups !== previousState.groups ||
				state.categories !== previousState.categories ||
				state.notes !== previousState.notes ||
				state.boardSettings !== previousState.boardSettings;

			if (hasChanged) {
				const { categories, groups, objects, notes, boardSettings } = state;
				listener({ categories, groups, objects, notes, boardSettings });
			}
		});
	},
};
