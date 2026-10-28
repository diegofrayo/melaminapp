import type { GroovedBoardObject } from "./grooved-board/grooved-board.types";
import type { SceneObject } from "./scene-object.types";
import type { WoodSheetObject } from "./wood-sheet/wood-sheet.types";

// Objects that are pieces to cut: they go in the cutlist and the boards layout (unless they're hidden or
// left out, see `isExcludedFromCutlist` in their props and in `SceneGroup`)
export type CutlistObject = WoodSheetObject | GroovedBoardObject;

export type CutlistObjectType = CutlistObject["type"];

export function isCutlistObject(object: SceneObject): object is CutlistObject {
	return object.type === "wood-sheet" || object.type === "grooved-board";
}
