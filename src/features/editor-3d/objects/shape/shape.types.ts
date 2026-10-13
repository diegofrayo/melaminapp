import type { SceneObjectBase } from "../../core/types";
import type { WoodSheetProps } from "../wood-sheet/wood-sheet.types";

// NOTE: A shape is modeled as a box, like a sheet, so it has the same props
export type ShapeProps = WoodSheetProps;

export type ShapeObject = SceneObjectBase<"shape", ShapeProps>;
