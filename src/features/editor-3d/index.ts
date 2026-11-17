export {
	type CategoryNameError,
	editorCommands,
	editorQueries,
	getObjectCategoryId,
	getSelectionItems,
	type ListDropPosition,
	type MoveItemToCategoryParams,
	type Selection,
	useCanRedo,
	useCanUndo,
	type Measurement,
	type MeasurementResult,
	useIsBoxSelectionActive,
	useIsMeasureToolActive,
	useIsMovingModeActive,
	useIsPresetPlacementActive,
	usePlacement,
	usePresets,
	usePresetThumbnail,
	useMeasurement,
	useMeasurementResult,
	useRenamingObjectId,
	useSceneBoardSettings,
	useSceneCategories,
	useSceneGroups,
	useSceneId,
	useSceneNotes,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
} from "./api";
export type { Axis, AxisAlignedBox, Vector3 } from "./core/types";
export {
	DEFAULT_DOOR_OPENING_DIRECTION,
	DOOR_OPENING_DIRECTIONS,
	SCENE_ACTION_TYPES,
} from "./actions/scene-action.constants";
export { hasTelescopicRail } from "./actions/scene-action-motion";
export type { DoorOpeningDirection, SceneAction, SceneActionType } from "./actions/scene-action.types";
export { getAxisMapping, getUnionBox } from "./core/bounds";
export { GUIDE_LINE_MOVABLE_AXES } from "./objects/guide-line/guide-line.constants";
export { formatCentimeters, formatMeasurementDistance } from "./core/units";
export {
	getCreatableObjectDefinitions,
	getObjectBox,
	getObjectDefinition,
	getObjectDefinitions,
	isGuideObject,
} from "./objects/registry";
export { getObjectsTree, type ObjectsTreeCategory } from "./objects/objects-tree";
export { type CutlistObject, type CutlistObjectType, isCutlistObject } from "./objects/cutlist-objects";
export { getFinishName } from "./objects/wood-sheet/wood-sheet.finishes";
export {
	WOOD_GRAIN_TEXTURE_PATH,
	WOOD_GRAIN_TILE_SIZE_MM,
} from "./objects/wood-sheet/wood-sheet.constants";
export { parseSceneDocument, serializeSceneFile } from "./objects/scene-file";
export { DEFAULT_BOARD_SETTINGS, getBoardStock, MIN_BOARD_SIZE_MM } from "./objects/board-settings";
export type {
	BoardSettings,
	BoardStock,
	SceneCategory,
	SceneDocument,
	SceneGroup,
	SceneObject,
	SceneObjectType,
} from "./objects/scene-object.types";
export type { GrainDirection, SheetEdge } from "./objects/wood-sheet/wood-sheet.types";
export type { Preset } from "./presets/preset-catalog";
export { default as PresetThumbnailsRenderer } from "./presets/preset-thumbnails-renderer";
export { default as EditorCanvas } from "./scene/editor-canvas";
export { default as ViewerCanvas } from "./scene/viewer-canvas";
export { EDITOR_SHORTCUTS_LIST } from "./shortcuts/editor-shortcuts-list";
