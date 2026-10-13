import type { SceneObjectBase } from "../../core/types";
import type { WoodSheetProps } from "../wood-sheet/wood-sheet.types";

// NOTE: A rail is modeled as a box, like a sheet, so it has the same props (`width` is its length)
export type TelescopicRailProps = WoodSheetProps;

export type TelescopicRailObject = SceneObjectBase<"telescopic-rail", TelescopicRailProps>;
