import type { SceneObjectBase } from "../../core/types";
import type { SheetLikeProps } from "../wood-sheet/wood-sheet.types";

// NOTE: A thin board drawn as a plain box, like a sheet, but with a fixed `thickness`
//       (`GROOVED_BOARD_THICKNESS_MM`) and no wood grain texture, grain direction or edges
export type GroovedBoardProps = SheetLikeProps & {
	// Free text about the piece (plain text)
	notes: string;
	// Services the piece needs (plain text), its own cutlist column
	services: string;

	// Left out of the cutlist (its group can also leave it out, see `SceneGroup`)
	isExcludedFromCutlist: boolean;
};

export type GroovedBoardObject = SceneObjectBase<"grooved-board", GroovedBoardProps>;
