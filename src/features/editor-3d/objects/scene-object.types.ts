import type { MeasuringTapeObject } from "./measuring-tape/measuring-tape.types";
import type { ShapeObject } from "./shape/shape.types";
import type { TelescopicRailObject } from "./telescopic-rail/telescopic-rail.types";
import type { TextObject } from "./text/text.types";
import type { WoodSheetObject } from "./wood-sheet/wood-sheet.types";

// NOTE: Add every new object type to this union
export type SceneObject =
	WoodSheetObject | TelescopicRailObject | ShapeObject | MeasuringTapeObject | TextObject;

export type SceneObjectType = SceneObject["type"];

// A set of objects that behave as a single piece of furniture. Objects reference it with `groupId`.
export type SceneGroup = {
	id: string;
	name: string;
};

// Everything that is saved, exported and included in the undo history
export type SceneDocument = {
	groups: SceneGroup[];
	objects: SceneObject[];
};
