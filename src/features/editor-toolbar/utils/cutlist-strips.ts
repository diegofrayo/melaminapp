import { getBoardStock, type BoardSettings } from "~/features/editor-3d";

import { getGroupKey, getPieceSize, getUsableSize, type PieceSize } from "./boards-layout";
import { joinSmallPieces } from "./boards-layout-strips";
import type { CutlistRow } from "./cutlist";

type JoinCutlistStripsParams = {
	// One row per piece (not grouped with `groupCutlistRows`)
	rows: CutlistRow[];
	settings: BoardSettings;
	// Text before the strips in a block's description (e.g. "Piezas pequeñas")
	stripsLabel: string;
};

// Joins the small pieces (strips) into blocks, one row each, exactly as the "Tableros" modal does
// (`joinSmallPieces` on each type, color and thickness, with that type's usable board size and kerf), so the
// cutlist lists the same pieces the boards are cut into. A block row is listed where its first listed
// strip was, with Cantidad 1, the block's size as Base × Altura (strips plus the kerf between them), no
// textured edges, a description that lists every strip with its own size, and the strips' non-empty
// services joined with " | ". Regular pieces, lone strips
// and strips too big for the board stay as they are.
export function joinCutlistStrips({
	rows,
	settings,
	stripsLabel,
}: JoinCutlistStripsParams): CutlistRow[] {
	const rowIndexes = new Map(rows.map((row, index) => [row.id, index]));
	const groupedRows = new Map<string, CutlistRow[]>();

	rows.forEach((row) => {
		const key = getGroupKey(row);
		groupedRows.set(key, [...(groupedRows.get(key) ?? []), row]);
	});

	return [...groupedRows.values()]
		.flatMap((groupRows) => joinGroup({ rows: groupRows, settings }))
		.map((piece) => ({
			index: Math.min(...getPieceRows(piece).map((row) => rowIndexes.get(row.id) ?? 0)),
			row: toCutlistRow({ piece, stripsLabel }),
		}))
		.sort((a, b) => a.index - b.index)
		.map(({ row }) => row);
}

// --- UTILS ---

type JoinGroupParams = {
	// Never empty, and all with the same type, color and thickness
	rows: CutlistRow[];
	settings: BoardSettings;
};

function joinGroup({ rows, settings }: JoinGroupParams): PieceSize[] {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];
	const { kerf, length, width } = getBoardStock(settings, firstRow.objectType);

	return joinSmallPieces({
		kerf,
		pieces: rows.map(getPieceSize),
		size: getUsableSize({ length, width }, kerf),
	});
}

function getPieceRows(piece: PieceSize): CutlistRow[] {
	return piece.strips.length === 0 ? [piece.row] : piece.strips.map(({ row }) => row);
}

type ToCutlistRowParams = {
	piece: PieceSize;
	stripsLabel: string;
};

// NOTE: The block is oriented on the board (`width` along its length, the grain), so it's turned back
//       to Base and Altura with its first strip's grain direction, the opposite of `getPieceSize`
function toCutlistRow({ piece, stripsLabel }: ToCutlistRowParams): CutlistRow {
	if (piece.strips.length === 0) return piece.row;

	const isGrainAlongBase = piece.row.grainDirection === "horizontal";
	const stripsDescription = piece.strips
		.map(({ row }) => `${row.description} (${formatSize(row)})`)
		.join(" | ");
	const stripsServices = piece.strips
		.map(({ row }) => row.services)
		.filter((services) => services !== "")
		.join(" | ");

	return {
		...piece.row,
		description: `${stripsLabel.toUpperCase()}: ${stripsDescription}`,
		services: stripsServices,
		quantity: 1,
		width: isGrainAlongBase ? piece.width : piece.height,
		height: isGrainAlongBase ? piece.height : piece.width,
		edges: { bottom: false, left: false, right: false, top: false },
	};
}

// Base × Altura of a strip, rounded to the millimeter as in the cutlist
function formatSize(row: CutlistRow): string {
	return `${Math.round(row.width)} × ${Math.round(row.height)}`;
}
