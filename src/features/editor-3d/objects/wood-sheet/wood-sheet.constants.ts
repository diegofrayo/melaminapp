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
