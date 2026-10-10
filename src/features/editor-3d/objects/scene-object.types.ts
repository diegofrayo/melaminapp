import type { WoodSheetObject } from "./wood-sheet/wood-sheet.types";

// NOTE: Add every new object type to this union
export type SceneObject = WoodSheetObject;

export type SceneObjectType = SceneObject["type"];
