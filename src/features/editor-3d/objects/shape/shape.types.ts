import type { SceneObjectBase } from "../../core/types";
import type { SheetLikeProps } from "../wood-sheet/wood-sheet.types";

// NOTE: A shape is modeled as a box, like a sheet, so it has the same box props, but not the wood
//       grain texture props of a wood sheet
export type ShapeProps = SheetLikeProps;

export type ShapeObject = SceneObjectBase<"shape", ShapeProps>;
