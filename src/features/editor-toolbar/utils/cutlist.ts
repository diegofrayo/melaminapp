import {
	type CutlistObject,
	type CutlistObjectType,
	type GrainDirection,
	type SheetEdge,
} from "~/features/editor-3d";

import { getCutlistDescription } from "./cutlist-description";
import { orientSheet } from "./cutlist-orientation";
import {
	getVisibleCutlistPieces,
	type CutlistPiece,
	type GetVisibleCutlistPiecesParams,
} from "./cutlist-pieces";

// Order of the edge columns of the cutlist (left, right, top, bottom of the unrotated sheet), labelled
// B1, B2, A1 and A2
export const CUTLIST_EDGES = ["left", "right", "top", "bottom"] as const satisfies readonly SheetEdge[];

// One piece to cut (a visible wood sheet or grooved board), or several identical ones merged by `groupCutlistRows`.
// Sizes in millimeters. Sizes, edges and grain are oriented as the sheet is placed in the scene (see
// `orientSheet`), not as the sheet's own unrotated width/height.
export type CutlistRow = {
	// Id of the (first) sheet, used as the row key
	id: string;
	// Name of the (first) sheet, shown on its piece in the "Tableros" modal
	name: string;
	// The Descripción column, built from the group or category, finish, name, notes and edges (see
	// `getCutlistDescription`)
	description: string;
	// The Servicios column: the sheet's services on one line (for a block of strips, theirs joined with " | ")
	services: string;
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

// Visible wood sheets and grooved boards that aren't left out of the cutlist (by their own flag or their group's), in the
// order of the objects list: each category (its groups' objects, then its ungrouped objects), then the
// groups and ungrouped objects without a category
export function getCutlistRows(params: GetVisibleCutlistPiecesParams): CutlistRow[] {
	return getVisibleCutlistPieces(params)
		.filter(({ isExcluded }) => isExcluded === false)
		.map(toCutlistRow);
}

// Visible wood sheets and grooved boards left out of the cutlist (by their own flag or their group's), in
// the same order as `getCutlistRows`. Shown at the end of the modal table, never exported.
export function getExcludedCutlistRows(params: GetVisibleCutlistPiecesParams): CutlistRow[] {
	return getVisibleCutlistPieces(params)
		.filter(({ isExcluded }) => isExcluded)
		.map(toCutlistRow);
}

// Merges identical pieces into one row with their `quantity`. Pieces are identical when their type, sizes
// (rounded to the millimeter, as shown), thickness, grain direction, edges, finish color, description
// (so their names and notes) and services match. A merged row stays where its first piece is.
export function groupCutlistRows(rows: CutlistRow[]): CutlistRow[] {
	const groupedRows = new Map<string, CutlistRow[]>();

	rows.forEach((row) => {
		const key = getPieceKey(row);
		groupedRows.set(key, [...(groupedRows.get(key) ?? []), row]);
	});

	return [...groupedRows.values()].map(mergeRows);
}

// --- UTILS ---

function toCutlistRow({ object, parentName }: CutlistPiece): CutlistRow {
	const { color, notes, services, thickness } = object.props;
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
		description: getCutlistDescription({ color, edges, name: object.name, notes, parentName }),
		services: toSingleLine(services),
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
		row.services,
	]);
}

// NOTE: `rows` is never empty (a key only exists once a row is added to it), and its pieces share
//       everything but their id and quantity
function mergeRows(rows: CutlistRow[]): CutlistRow {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];

	return { ...firstRow, quantity: rows.reduce((total, { quantity }) => total + quantity, 0) };
}

// NOTE: Sizes can be fractional after a resize, but pieces are cut to the millimeter
export function formatMillimeters(value: number): string {
	return String(Math.round(value));
}

// Every run of whitespace (line breaks included) becomes one space, so the cell stays on one line
function toSingleLine(text: string): string {
	return text.trim().replace(/\s+/g, " ");
}
