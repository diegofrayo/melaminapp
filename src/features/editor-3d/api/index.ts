// Public API of the editor. Code outside the editor (and the editor UI itself) reads and changes
// the scene only through these commands, queries and hooks, never through the stores directly.

import { categoryCommands } from "./category-commands";
import { clipboardCommands } from "./clipboard-commands";
import { cornerMoveCommands } from "./corner-move-commands";
import { groupCommands } from "./group-commands";
import { listOrderCommands } from "./list-order-commands";
import { measureCommands } from "./measure-commands";
import { objectCommands } from "./object-commands";
import { objectsCommands } from "./objects-commands";
import { placementCommands } from "./placement-commands";
import { presetCommands } from "./preset-commands";
import { sceneCommands } from "./scene-commands";
import { selectionCommands } from "./selection-commands";

export const editorCommands = {
	...objectCommands,
	...objectsCommands,
	...groupCommands,
	...listOrderCommands,
	...categoryCommands,
	...clipboardCommands,
	...selectionCommands,
	...cornerMoveCommands,
	...measureCommands,
	...placementCommands,
	...presetCommands,
	...sceneCommands,
};

export { editorQueries } from "./queries";
export type { ListDropPosition } from "./list-order-commands";
export type { MoveItemToCategoryParams } from "./category-commands";
export { type CategoryNameError, getObjectCategoryId, getSelectionItems } from "./category-utils";
export * from "./hooks";
export type { Selection } from "../store/selection";
export type {
	CornerMove,
	CornerMoveTarget,
	CornerMoveTargetKind,
	HoveredSourceCorner,
	Measurement,
	Placement,
	PlacementPointer,
	PointerTarget,
	PointerTargetKind,
} from "../store/interaction-store";
export type { PlacementResult } from "./placement-utils";
export type {
	ComputeMeasurementReturn as MeasurementResult,
	MeasurementAxis,
	MeasurementGuide,
} from "../core/measurement";
