import type { SceneAction } from "../actions/scene-action.types";
import type { GroovedBoardObject } from "./grooved-board/grooved-board.types";
import type { GuideLineObject } from "./guide-line/guide-line.types";
import type { MeasuringTapeObject } from "./measuring-tape/measuring-tape.types";
import type { ShapeObject } from "./shape/shape.types";
import type { TelescopicRailObject } from "./telescopic-rail/telescopic-rail.types";
import type { TextObject } from "./text/text.types";
import type { WoodSheetObject } from "./wood-sheet/wood-sheet.types";

// NOTE: Add every new object type to this union
export type SceneObject =
	| WoodSheetObject
	| GroovedBoardObject
	| TelescopicRailObject
	| ShapeObject
	| MeasuringTapeObject
	| TextObject
	| GuideLineObject;

export type SceneObjectType = SceneObject["type"];

// A folder of the objects list, to organize the scene. It contains whole groups and ungrouped objects,
// which reference it with `categoryId`. Categories don't nest, and they stay when they're empty.
export type SceneCategory = {
	id: string;
	name: string;
};

// A set of objects that behave as a single piece of furniture. Objects reference it with `groupId`.
export type SceneGroup = {
	id: string;
	name: string;
	categoryId: string | null;

	// Leaves every object of the group out of the cutlist, whatever their own flag says
	isExcludedFromCutlist: boolean;

	// What its marker does in the viewer, `null` for none (see docs/specs/object-actions.md)
	action: SceneAction | null;
};

// The objects, groups and categories of a scene: what the undo history snapshots and the clipboard copies
export type SceneContent = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// Stock boards the pieces of the project are cut from (the "Tableros" modal), in millimeters
// A kind of stock board, in millimeters
export type BoardStock = {
	// Size along the board's grain
	length: number;
	width: number;
	// Width of the saw cut, left between the pieces
	kerf: number;
};

// The stock boards of the "Tableros" modal: the melamine boards (the wood sheets) at the top level, as
// before grooved boards existed, and the grooved boards' own size and kerf in `groovedBoard`
// NOTE: The wood sheet fields stay flat so the scenes saved before `groovedBoard` load unchanged
export type BoardSettings = BoardStock & {
	groovedBoard: BoardStock;
};

// Everything that is saved and exported
export type SceneDocument = SceneContent & {
	// Free text about the project (plain text). It's not part of the undo history.
	notes: string;
	// Not part of the undo history either
	boardSettings: BoardSettings;
};
