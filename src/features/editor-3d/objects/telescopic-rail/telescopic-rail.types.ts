import type { SceneObjectBase } from "../../core/types";
import type { SheetLikeProps } from "../wood-sheet/wood-sheet.types";

// NOTE: A rail is modeled as a box, like a sheet, so it has the same box props (`width` is its length),
//       but not the wood grain texture props of a wood sheet
export type TelescopicRailProps = SheetLikeProps;

export type TelescopicRailObject = SceneObjectBase<"telescopic-rail", TelescopicRailProps>;
