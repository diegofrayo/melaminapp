import type { SceneObjectBase } from "../../core/types";

export type WoodSheetProps = {
	color: string;

	// Dimensions in millimeters
	height: number;
	thickness: number;
	width: number;
};

export type WoodSheetObject = SceneObjectBase<"wood-sheet", WoodSheetProps>;
