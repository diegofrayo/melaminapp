import { getFinishName, type GrainDirection, type SheetEdge } from "~/features/editor-3d";

import { CUTLIST_EDGES, formatMillimeters, type CutlistRow } from "./cutlist";

// Formats of the copied TSV and the downloaded CSV, one per spreadsheet the cutlist is pasted into. The
// first one is the default.
export const CUTLIST_TEMPLATES = ["madecentro-optimizador", "madecentro-legacy"] as const;

export type CutlistTemplate = (typeof CUTLIST_TEMPLATES)[number];

// Order of the edge columns of the "Madecentro optimizador" template: Superior (A1), Inferior (A2),
// Izquierdo (B1) and Derecho (B2)
const OPTIMIZER_EDGES = ["top", "bottom", "left", "right"] as const satisfies readonly SheetEdge[];

// Texts of the table that depend on the language
export type CutlistTableLabels = {
	// The modal and the "Madecentro legacy" template
	columns: {
		color: string;
		furniture: string;
		quantity: string;
		width: string;
		height: string;
		description: string;
		services: string;
		rotate: string;
		edges: Record<SheetEdge, string>;
		// Shown before the edge headers in the modal ("Canto B1"), not in the exports ("B1")
		edgePrefix: string;
	};
	// The "Madecentro optimizador" template
	optimizerColumns: {
		width: string;
		height: string;
		quantity: string;
		description: string;
		grain: string;
		edges: Record<SheetEdge, string>;
		services: string;
	};
	grainDirections: Record<GrainDirection, string>;
	no: string;
	yes: string;
};

// Where the table is used: the modal, or the copied TSV and downloaded CSV in one of the templates
export type CutlistTableTarget = CutlistTemplate | "modal";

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

// The cells of the cutlist as text, with the columns of the modal or of an export template
export function getCutlistTable({ labels, rows, target }: GetCutlistTableParams): CutlistTable {
	const columns = getColumnDefinitions({ labels, target });

	return {
		columns: columns.map(({ id, isNumeric, label }) => ({ id, isNumeric, label })),
		rows: rows.map((row) => columns.map((column) => column.getValue(row))),
	};
}

export function isCutlistTemplate(value: unknown): value is CutlistTemplate {
	return CUTLIST_TEMPLATES.some((template) => template === value);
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
	getValue: (row: CutlistRow) => string;
};

type GetColumnDefinitionsParams = {
	labels: CutlistTableLabels;
	target: CutlistTableTarget;
};

function getColumnDefinitions({
	labels,
	target,
}: GetColumnDefinitionsParams): CutlistColumnDefinition[] {
	if (target === "madecentro-optimizador") return getOptimizerColumns(labels);

	return getLegacyColumns({ isModal: target === "modal", labels });
}

type GetLegacyColumnsParams = {
	isModal: boolean;
	labels: CutlistTableLabels;
};

// Columns of the modal and of the "Madecentro legacy" template. "Mueble" (exports only) is always empty, to
// be filled in the spreadsheet, "Rotar" reads "Sí" for a piece with its grain along Base (horizontal) and
// is empty otherwise, and "Servicios" is only in the modal. The edge columns
// read "Canto B1" with "Sí"/"No" in the modal, and "B1" with "1"/empty in the exports.
function getLegacyColumns({ isModal, labels }: GetLegacyColumnsParams): CutlistColumnDefinition[] {
	const { columns, no, yes } = labels;

	return [
		{ id: "color", label: columns.color, isNumeric: false, getValue: (row) => getFinishName(row.color) },
		...(isModal
			? []
			: [{ id: "furniture", label: columns.furniture, isNumeric: false, getValue: (): string => "" }]),
		getQuantityColumn(columns.quantity),
		getWidthColumn(columns.width),
		getHeightColumn(columns.height),
		getDescriptionColumn(columns.description),
		...(isModal ? [getServicesColumn(columns.services)] : []),
		{
			id: "rotate",
			label: columns.rotate,
			isNumeric: false,
			getValue: (row) => (row.grainDirection === "horizontal" ? yes : ""),
		},
		...CUTLIST_EDGES.map((edge) => ({
			id: `edge-${edge}`,
			label: isModal ? `${columns.edgePrefix} ${columns.edges[edge]}` : columns.edges[edge],
			isNumeric: false,
			getValue: (row: CutlistRow): string =>
				getLegacyEdgeValue({ hasEdge: row.edges[edge], isModal, no, yes }),
		})),
	];
}

// Columns of the "Madecentro optimizador" template. Veta is the grain direction as the piece is placed
// (so along Alto when it's vertical), and each edge column holds the finish name (as in the Color column of
// the legacy template, e.g. "Blanco") for a textured edge and is empty otherwise.
function getOptimizerColumns(labels: CutlistTableLabels): CutlistColumnDefinition[] {
	const { grainDirections, optimizerColumns: columns } = labels;

	return [
		getWidthColumn(columns.width),
		getHeightColumn(columns.height),
		getQuantityColumn(columns.quantity),
		getDescriptionColumn(columns.description),
		{
			id: "grain",
			label: columns.grain,
			isNumeric: false,
			getValue: (row) => grainDirections[row.grainDirection],
		},
		...OPTIMIZER_EDGES.map((edge) => ({
			id: `edge-${edge}`,
			label: columns.edges[edge],
			isNumeric: false,
			getValue: (row: CutlistRow): string => (row.edges[edge] ? getFinishName(row.color) : ""),
		})),
		getServicesColumn(columns.services),
	];
}

function getQuantityColumn(label: string): CutlistColumnDefinition {
	return { id: "quantity", label, isNumeric: true, getValue: (row) => String(row.quantity) };
}

function getWidthColumn(label: string): CutlistColumnDefinition {
	return { id: "width", label, isNumeric: true, getValue: (row) => formatMillimeters(row.width) };
}

function getHeightColumn(label: string): CutlistColumnDefinition {
	return { id: "height", label, isNumeric: true, getValue: (row) => formatMillimeters(row.height) };
}

function getDescriptionColumn(label: string): CutlistColumnDefinition {
	return { id: "description", label, isNumeric: false, getValue: (row) => row.description };
}

function getServicesColumn(label: string): CutlistColumnDefinition {
	return { id: "services", label, isNumeric: false, getValue: (row) => row.services };
}

type GetLegacyEdgeValueParams = {
	hasEdge: boolean;
	isModal: boolean;
	no: string;
	yes: string;
};

function getLegacyEdgeValue({ hasEdge, isModal, no, yes }: GetLegacyEdgeValueParams): string {
	if (isModal) return hasEdge ? yes : no;

	return hasEdge ? "1" : "";
}

function getHeader(table: CutlistTable): string[] {
	return table.columns.map(({ label }) => label);
}

function escapeCSVCell(cell: string): string {
	return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}
