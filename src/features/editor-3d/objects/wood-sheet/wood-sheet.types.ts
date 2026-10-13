import type { SceneObjectBase } from "../../core/types";

export type WoodSheetProps = {
	color: string;

	// Dimensions in millimeters
	height: number;
	thickness: number;
	width: number;
};

export type WoodSheetObject = SceneObjectBase<"wood-sheet", WoodSheetProps>;

// Any object with the props of a sheet (e.g. a telescopic rail), so it can reuse its 3D component and inspectors
export type SheetLikeObject = SceneObjectBase<string, WoodSheetProps>;
