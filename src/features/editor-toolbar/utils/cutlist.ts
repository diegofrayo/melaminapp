import {
	getFinishName,
	getObjectsTree,
	isCutlistObject,
	type CutlistObject,
	type CutlistObjectType,
	type GrainDirection,
	type SceneCategory,
	type SceneGroup,
	type SceneObject,
	type SheetEdge,
} from "~/features/editor-3d";

import { getCutlistDescription } from "./cutlist-description";
import { orientSheet } from "./cutlist-orientation";

// Order of the edge columns of the cutlist (left, right, top, bottom of the unrotated sheet), labelled
// B1, B2, A1 and A2
const CUTLIST_EDGES = ["left", "right", "top", "bottom"] as const satisfies readonly SheetEdge[];

// One piece to cut (a visible wood sheet or grooved board), or several identical ones merged by `groupCutlistRows`.
// Sizes in millimeters. Sizes, edges and grain are oriented as the sheet is placed in the scene (see
// `orientSheet`), not as the sheet's own unrotated width/height.
export type CutlistRow = {
	// Id of the (first) sheet, used as the row key
	id: string;
	// Name of the (first) sheet, shown on its piece in the "Tableros" modal
	name: string;
	// The Descripción column, built from the category, finish, name, notes and edges (see
	// `getCutlistDescription`)
	description: string;
	quantity: number;
	// Kind of board it's cut from: pieces of different types are never merged nor packed together
	objectType: CutlistObjectType;
	color: string;
	// Base and Altura
	width: number;
	height: number;
	// NOTE: Not columns, but pieces of different thickness or grain direction are never merged
	thickness: number;
	grainDirection: GrainDirection;

	// Whether each edge has a textured finish ("Con textura"), shown as an edge band in the cutlist.
	// `top`/`bottom` run along Base (A1/A2) and `left`/`right` along Altura (B1/B2)
	edges: Record<SheetEdge, boolean>;
};

type GetCutlistRowsParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// Visible wood sheets and grooved boards that aren't left out of the cutlist (by their own flag or their group's), in the
// order of the objects list: each category (its groups' objects, then its ungrouped objects), then the
// groups and ungrouped objects without a category
export function getCutlistRows(params: GetCutlistRowsParams): CutlistRow[] {
	const tree = getObjectsTree(params);
	// Each object with the name of its category (its group's, for grouped objects)
	const orderedPieces = [
		...tree.categories.flatMap(({ category, groups, objects }) =>
			[...groups.flatMap((group) => group.objects), ...objects].map((object) => ({
				category: category.name,
				object,
			})),
		),
		...[...tree.groups.flatMap((group) => group.objects), ...tree.objects].map((object) => ({
			category: "",
			object,
		})),
	];

	const excludedGroupIds = new Set(
		params.groups.filter((group) => group.isExcludedFromCutlist).map(({ id }) => id),
	);

	return orderedPieces
		.filter((piece): piece is CutlistPiece => isVisibleCutlistObject(piece.object))
		.filter(({ object }) => !isExcludedFromCutlist({ excludedGroupIds, object }))
		.map(toCutlistRow);
}

// Merges identical pieces into one row with their `quantity`. Pieces are identical when their type, sizes
// (rounded to the millimeter, as shown), thickness, grain direction, edges, finish color and description
// (so their names and notes) match. A merged row stays where its first piece is.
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
		color: string;
		furniture: string;
		quantity: string;
		width: string;
		height: string;
		description: string;
		rotate: string;
		edges: Record<SheetEdge, string>;
		// Shown before the edge headers in the modal ("Canto B1"), not in the exports ("B1")
		edgePrefix: string;
	};
	no: string;
	yes: string;
};

// Where the table is used: the modal, or the copied TSV and downloaded CSV
export type CutlistTableTarget = "export" | "modal";

export type CutlistTableColumn = {
	id: string;
	label: string;
	// Numbers are right-aligned in the modal
	isNumeric: boolean;
};

export type CutlistTable = {
	columns: CutlistTableColumn[];
	rows: string[][];
};

type GetCutlistTableParams = {
	labels: CutlistTableLabels;
	rows: CutlistRow[];
	target: CutlistTableTarget;
};

// The cells of the cutlist as text. The modal and the exports share the columns, except the ones only
// shown in one of them (the empty "Mueble" is export-only).
export function getCutlistTable({ labels, rows, target }: GetCutlistTableParams): CutlistTable {
	const columns = getColumnDefinitions({ labels, target }).filter(
		(column) => column.target === undefined || column.target === target,
	);

	return {
		columns: columns.map(({ id, isNumeric, label }) => ({ id, isNumeric, label })),
		rows: rows.map((row) => columns.map((column) => column.getValue(row))),
	};
}

// Comma-separated, with a CRLF line ending; cells with a comma, a quote or a line break are quoted
export function serializeCutlistCSV(table: CutlistTable): string {
	return [getHeader(table), ...table.rows]
		.map((cells) => cells.map(escapeCSVCell).join(","))
		.join("\r\n");
}

// Tab-separated, for pasting into a spreadsheet. Tabs and line breaks inside a cell become spaces, so
// each row stays on one line.
export function serializeCutlistTSV(table: CutlistTable): string {
	return [getHeader(table), ...table.rows]
		.map((cells) => cells.map((cell) => cell.replace(/[\t\r\n]+/g, " ")).join("\t"))
		.join("\n");
}

// --- UTILS ---

type CutlistColumnDefinition = CutlistTableColumn & {
	// Only in the modal or only in the exports; in both when it's not set
	target?: CutlistTableTarget;
	getValue: (row: CutlistRow) => string;
};

type GetColumnDefinitionsParams = {
	labels: CutlistTableLabels;
	target: CutlistTableTarget;
};

// Columns of the cutlist, in order. "Mueble" and "Rotar" are always empty, to be filled in the
// spreadsheet. The edge columns read "Canto B1" with "Sí"/"No" in the modal, and "B1" with "1"/empty
// in the exports.
function getColumnDefinitions({
	labels,
	target,
}: GetColumnDefinitionsParams): CutlistColumnDefinition[] {
	const { columns, no, yes } = labels;
	const isModal = target === "modal";

	return [
		{ id: "color", label: columns.color, isNumeric: false, getValue: (row) => getFinishName(row.color) },
		{
			id: "furniture",
			label: columns.furniture,
			isNumeric: false,
			target: "export",
			getValue: () => "",
		},
		{
			id: "quantity",
			label: columns.quantity,
			isNumeric: true,
			getValue: (row) => String(row.quantity),
		},
		{
			id: "width",
			label: columns.width,
			isNumeric: true,
			getValue: (row) => formatMillimeters(row.width),
		},
		{
			id: "height",
			label: columns.height,
			isNumeric: true,
			getValue: (row) => formatMillimeters(row.height),
		},
		{
			id: "description",
			label: columns.description,
			isNumeric: false,
			getValue: (row) => row.description,
		},
		{ id: "rotate", label: columns.rotate, isNumeric: false, getValue: () => "" },
		...CUTLIST_EDGES.map((edge) => ({
			id: `edge-${edge}`,
			label: isModal ? `${columns.edgePrefix} ${columns.edges[edge]}` : columns.edges[edge],
			isNumeric: false,
			getValue: (row: CutlistRow): string =>
				getEdgeValue({ hasEdge: row.edges[edge], isModal, no, yes }),
		})),
	];
}

type GetEdgeValueParams = {
	hasEdge: boolean;
	isModal: boolean;
	no: string;
	yes: string;
};

function getEdgeValue({ hasEdge, isModal, no, yes }: GetEdgeValueParams): string {
	if (isModal) return hasEdge ? yes : no;

	return hasEdge ? "1" : "";
}

function getHeader(table: CutlistTable): string[] {
	return table.columns.map(({ label }) => label);
}

function isVisibleCutlistObject(object: SceneObject): object is CutlistObject {
	return isCutlistObject(object) && object.isHidden === false;
}

type IsExcludedFromCutlistParams = {
	excludedGroupIds: Set<string>;
	object: CutlistObject;
};

// NOTE: The group wins: a sheet of an excluded group is left out even if its own flag is off
function isExcludedFromCutlist({ excludedGroupIds, object }: IsExcludedFromCutlistParams): boolean {
	return (
		object.props.isExcludedFromCutlist ||
		(object.groupId !== null && excludedGroupIds.has(object.groupId))
	);
}

type CutlistPiece = {
	category: string;
	object: CutlistObject;
};

function toCutlistRow({ category, object }: CutlistPiece): CutlistRow {
	const { color, notes, thickness } = object.props;
	const { base, edges, grainDirection, height } = orientSheet({
		edges: getTexturedEdges(object),
		grainDirection: getGrainDirection(object),
		height: object.props.height,
		rotation: object.rotation,
		width: object.props.width,
	});

	return {
		id: object.id,
		name: object.name,
		description: getCutlistDescription({ category, color, edges, name: object.name, notes }),
		quantity: 1,
		objectType: object.type,
		color,
		width: base,
		height,
		thickness,
		grainDirection,
		edges,
	};
}

// NOTE: Grooved boards have no edge finishes
function getTexturedEdges(object: CutlistObject): Record<SheetEdge, boolean> {
	if (object.type === "grooved-board") {
		return { bottom: false, left: false, right: false, top: false };
	}

	return {
		bottom: object.props.edges.bottom.isTextured,
		left: object.props.edges.left.isTextured,
		right: object.props.edges.right.isTextured,
		top: object.props.edges.top.isTextured,
	};
}

// NOTE: Grooved boards have no grain, so they're laid out like a sheet with the default (vertical) grain:
//       their height runs along the board's length, and they're never rotated
function getGrainDirection(object: CutlistObject): GrainDirection {
	return object.type === "grooved-board" ? "vertical" : object.props.grainDirection;
}

function getPieceKey(row: CutlistRow): string {
	return JSON.stringify([
		row.objectType,
		formatMillimeters(row.width),
		formatMillimeters(row.height),
		formatMillimeters(row.thickness),
		row.grainDirection,
		CUTLIST_EDGES.map((edge) => row.edges[edge]),
		row.color.toLowerCase(),
		row.description,
	]);
}

// NOTE: `rows` is never empty (a key only exists once a row is added to it), and its pieces share
//       everything but their id and quantity
function mergeRows(rows: CutlistRow[]): CutlistRow {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];

	return { ...firstRow, quantity: rows.reduce((total, { quantity }) => total + quantity, 0) };
}

// NOTE: Sizes can be fractional after a resize, but pieces are cut to the millimeter
function formatMillimeters(value: number): string {
	return String(Math.round(value));
}

function escapeCSVCell(cell: string): string {
	return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}
