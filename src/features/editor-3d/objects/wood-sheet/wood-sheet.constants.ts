import type { EdgeGrainDirection, GrainDirection, SheetEdge } from "./wood-sheet.types";

export const MELAMINE_FINISHES = [
	{ id: "white", color: "#f5f5f0" },
	{ id: "pearlGray", color: "#dcdcd7" },
	{ id: "ashGray", color: "#b9b8b1" },
	{ id: "stoneGray", color: "#94938c" },
	{ id: "slateGray", color: "#6b6c70" },
	{ id: "graphite", color: "#4a4a4f" },
	{ id: "black", color: "#1f1f1f" },
	{ id: "naturalOak", color: "#c9a26b" },
	{ id: "cherry", color: "#9a4f33" },
	{ id: "walnut", color: "#6b4a2f" },
] as const;

export type MelamineFinishId = (typeof MELAMINE_FINISHES)[number]["id"];

export const MIN_SHEET_DIMENSION_MM = 1;

// Outline drawn around the box of a sheet
export const SHEET_OUTLINE_COLOR = "#71717a";
export const SHEET_OUTLINE_WIDTH = 1;
export const SELECTED_SHEET_OUTLINE_COLOR = "#0ea5e9";
export const SELECTED_SHEET_OUTLINE_WIDTH = 2.5;

export const GRAIN_DIRECTIONS = ["vertical", "horizontal"] as const satisfies readonly GrainDirection[];

export const DEFAULT_GRAIN_DIRECTION: GrainDirection = "vertical";

export const EDGE_GRAIN_DIRECTIONS = [
	"lengthwise",
	"crosswise",
] as const satisfies readonly EdgeGrainDirection[];

export const DEFAULT_EDGE_GRAIN_DIRECTION: EdgeGrainDirection = "lengthwise";

export const SHEET_EDGES = ["top", "bottom", "left", "right"] as const satisfies readonly SheetEdge[];

// NOTE: Grayscale image (CC0, ambientCG "Wood092") with the grain running vertically, tinted by the
//       finish color of each sheet
export const WOOD_GRAIN_TEXTURE_PATH = "/textures/wood-grain.jpg";

// Real-world size of one tile of the wood grain texture, so the grain keeps its scale on any sheet size
export const WOOD_GRAIN_TILE_SIZE_MM = 600;
