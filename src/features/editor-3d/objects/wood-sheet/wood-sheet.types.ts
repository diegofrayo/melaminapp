import type { OpenDoorAction } from "../../actions/scene-action.types";
import type { SceneObjectBase } from "../../core/types";

// Props of any box-like object drawn as a sheet (wood sheets, telescopic rails, shapes)
export type SheetLikeProps = {
	color: string;

	// Dimensions in millimeters
	height: number;
	thickness: number;
	width: number;
};

// Direction of the wood grain on the front and back faces, in the sheet's own (unrotated) frame:
// `vertical` runs along its height, `horizontal` along its width
export type GrainDirection = "horizontal" | "vertical";

// Direction of the wood grain on an edge: `lengthwise` runs along the edge, `crosswise` across it
// (through the thickness)
export type EdgeGrainDirection = "crosswise" | "lengthwise";

// NOTE: Named after the sheet's own (unrotated) orientation
export type SheetEdge = "bottom" | "left" | "right" | "top";

export type WoodSheetEdgeFinish = {
	grainDirection: EdgeGrainDirection;
	isTextured: boolean;
};

export type WoodSheetProps = SheetLikeProps & {
	grainDirection: GrainDirection;
	edges: Record<SheetEdge, WoodSheetEdgeFinish>;

	// Free text about the piece (plain text)
	notes: string;
	// Services the piece needs (plain text), its own cutlist column
	services: string;

	// Left out of the cutlist (its group can also leave it out, see `SceneGroup`)
	isExcludedFromCutlist: boolean;

	// What its marker does in the viewer, `null` for none (see docs/specs/object-actions.md)
	action: OpenDoorAction | null;
};

export type WoodSheetObject = SceneObjectBase<"wood-sheet", WoodSheetProps>;

// Any object with the props of a sheet (e.g. a telescopic rail), so it can reuse its 3D component and inspectors
export type SheetLikeObject = SceneObjectBase<string, SheetLikeProps>;
