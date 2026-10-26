import {
	getObjectsTree,
	type GrainDirection,
	type SceneCategory,
	type SceneGroup,
	type SceneObject,
	type SheetEdge,
	type WoodSheetObject,
} from "~/features/editor-3d";

// Order of the edge columns of the cutlist (left, right, top, bottom of the unrotated sheet)
const CUTLIST_EDGES = ["left", "right", "top", "bottom"] as const satisfies readonly SheetEdge[];

// One piece to cut (a visible wood sheet), or several identical ones merged by `groupCutlistRows`.
// Sizes in millimeters.
export type CutlistRow = {
	// Id of the (first) sheet, used as the row key
	id: string;
	name: string;
	quantity: number;
	// Finish color: not a column, but pieces of different finishes are never merged
	color: string;
	width: number;
	height: number;
	thickness: number;
	notes: string;
	grainDirection: GrainDirection;

	// Whether each edge has a textured finish ("Con textura"), shown as an edge band in the cutlist
	edges: Record<SheetEdge, boolean>;
};

type GetCutlistRowsParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// Visible wood sheets that aren't left out of the cutlist (by their own flag or their group's), in the
// order of the objects list: each category (its groups' objects, then its ungrouped objects), then the
// groups and ungrouped objects without a category
export function getCutlistRows(params: GetCutlistRowsParams): CutlistRow[] {
	const tree = getObjectsTree(params);
	const orderedObjects = [
		...tree.categories.flatMap((category) => [
			...category.groups.flatMap((group) => group.objects),
			...category.objects,
		]),
		...tree.groups.flatMap((group) => group.objects),
		...tree.objects,
	];

	const excludedGroupIds = new Set(
		params.groups.filter((group) => group.isExcludedFromCutlist).map(({ id }) => id),
	);

	return orderedObjects
		.filter(isVisibleWoodSheet)
		.filter((object) => !isExcludedFromCutlist({ excludedGroupIds, object }))
		.map(toCutlistRow);
}

// Merges identical pieces into one row with their `quantity`. Pieces are identical when their sizes
// (rounded to the millimeter, as shown), grain direction, edges and finish color match; names and notes
// don't need to. A merged row lists each distinct name (", ") and each distinct non-empty note (" / "),
// and stays where its first piece is.
export function groupCutlistRows(rows: CutlistRow[]): CutlistRow[] {
	const groupedRows = new Map<string, CutlistRow[]>();

	rows.forEach((row) => {
		const key = getPieceKey(row);
		groupedRows.set(key, [...(groupedRows.get(key) ?? []), row]);
	});

	return [...groupedRows.values()].map(mergeRows);
}

// Texts of the table that depend on the language
export type CutlistTableLabels = {
	columns: {
		name: string;
		quantity: string;
		width: string;
		height: string;
		thickness: string;
		notes: string;
		grainDirection: string;
		edges: Record<SheetEdge, string>;
	};
	grainDirections: Record<GrainDirection, string>;
	no: string;
	yes: string;
};

export type CutlistTable = {
	header: string[];
	rows: string[][];
};

type GetCutlistTableParams = {
	labels: CutlistTableLabels;
	rows: CutlistRow[];
};

// The cells of the cutlist as text, shared by the modal table and the CSV/TSV exports
export function getCutlistTable({ labels, rows }: GetCutlistTableParams): CutlistTable {
	const { columns } = labels;

	return {
		header: [
			columns.name,
			columns.quantity,
			columns.width,
			columns.height,
			columns.thickness,
			columns.notes,
			columns.grainDirection,
			...CUTLIST_EDGES.map((edge) => columns.edges[edge]),
		],
		rows: rows.map((row) => [
			row.name,
			String(row.quantity),
			formatMillimeters(row.width),
			formatMillimeters(row.height),
			formatMillimeters(row.thickness),
			row.notes,
			labels.grainDirections[row.grainDirection],
			...CUTLIST_EDGES.map((edge) => (row.edges[edge] ? labels.yes : labels.no)),
		]),
	};
}

// Comma-separated, with a CRLF line ending; cells with a comma, a quote or a line break are quoted
export function serializeCutlistCSV(table: CutlistTable): string {
	return [table.header, ...table.rows].map((cells) => cells.map(escapeCSVCell).join(",")).join("\r\n");
}

// Tab-separated, for pasting into a spreadsheet. Tabs and line breaks inside a cell become spaces, so
// each row stays on one line.
export function serializeCutlistTSV(table: CutlistTable): string {
	return [table.header, ...table.rows]
		.map((cells) => cells.map((cell) => cell.replace(/[\t\r\n]+/g, " ")).join("\t"))
		.join("\n");
}

// --- UTILS ---

function isVisibleWoodSheet(object: SceneObject): object is WoodSheetObject {
	return object.type === "wood-sheet" && object.isHidden === false;
}

type IsExcludedFromCutlistParams = {
	excludedGroupIds: Set<string>;
	object: WoodSheetObject;
};

// NOTE: The group wins: a sheet of an excluded group is left out even if its own flag is off
function isExcludedFromCutlist({ excludedGroupIds, object }: IsExcludedFromCutlistParams): boolean {
	return (
		object.props.isExcludedFromCutlist ||
		(object.groupId !== null && excludedGroupIds.has(object.groupId))
	);
}

function toCutlistRow(object: WoodSheetObject): CutlistRow {
	const { color, edges, grainDirection, height, notes, thickness, width } = object.props;

	return {
		id: object.id,
		name: object.name,
		quantity: 1,
		color,
		width,
		height,
		thickness,
		notes,
		grainDirection,
		edges: {
			bottom: edges.bottom.isTextured,
			left: edges.left.isTextured,
			right: edges.right.isTextured,
			top: edges.top.isTextured,
		},
	};
}

function getPieceKey(row: CutlistRow): string {
	return JSON.stringify([
		formatMillimeters(row.width),
		formatMillimeters(row.height),
		formatMillimeters(row.thickness),
		row.grainDirection,
		CUTLIST_EDGES.map((edge) => row.edges[edge]),
		row.color.toLowerCase(),
	]);
}

// NOTE: `rows` is never empty (a key only exists once a row is added to it)
function mergeRows(rows: CutlistRow[]): CutlistRow {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];

	return {
		...firstRow,
		name: getDistinctValues(rows.map(({ name }) => name)).join(", "),
		notes: getDistinctValues(rows.map(({ notes }) => notes.trim())).join(" / "),
		quantity: rows.reduce((total, { quantity }) => total + quantity, 0),
	};
}

// Distinct non-empty values, in their first order
function getDistinctValues(values: string[]): string[] {
	return [...new Set(values.filter((value) => value !== ""))];
}

// NOTE: Sizes can be fractional after a resize, but pieces are cut to the millimeter
function formatMillimeters(value: number): string {
	return String(Math.round(value));
}

function escapeCSVCell(cell: string): string {
	return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}
