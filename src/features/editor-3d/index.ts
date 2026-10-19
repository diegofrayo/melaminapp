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
	useIsBoxSelectionActive,
	useIsMovingModeActive,
	useRenamingObjectId,
	useSceneCategories,
	useSceneGroups,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
} from "./api";
export type { Axis, AxisAlignedBox, Vector3 } from "./core/types";
export { getUnionBox } from "./core/bounds";
export { formatCentimeters } from "./core/units";
export { getObjectBox, getObjectDefinition, getObjectDefinitions } from "./objects/registry";
export { parseSceneDocument } from "./objects/scene-file";
export type {
	SceneCategory,
	SceneDocument,
	SceneGroup,
	SceneObject,
	SceneObjectType,
} from "./objects/scene-object.types";
export { default as EditorCanvas } from "./scene/editor-canvas";
export { EDITOR_SHORTCUTS_LIST } from "./shortcuts/editor-shortcuts-list";
