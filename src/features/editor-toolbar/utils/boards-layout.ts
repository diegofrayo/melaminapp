import { getBoardStock, type BoardSettings, type CutlistObjectType } from "~/features/editor-3d";

import { packPieces } from "./boards-layout-packing";
import { getPieceArea, joinNarrowPieces } from "./boards-layout-strips";
import type { CutlistRow } from "./cutlist";

// A rectangle on a board, in millimeters. The board is drawn lying down: `x` and `width` run along its
// length (the grain), `y` and `height` along its width, from its top left corner.
export type BoardRect = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export type BoardPiece = {
	// The cutlist row of the piece (one per sheet, never merged), or of the first strip of a block
	row: CutlistRow;
	rect: BoardRect;
	// Narrow pieces joined into this one, a block (see `joinNarrowPieces`), with their rectangles relative
	// to it; empty for a regular piece
	strips: BoardStrip[];
};

export type BoardStrip = {
	row: CutlistRow;
	rect: BoardRect;
};

export type Board = {
	// Size of this board in millimeters: the full board, or half of it (see `isHalf`)
	length: number;
	width: number;
	// Half of a board (cut across or along its length), used when its pieces fit in it
	isHalf: boolean;
	// The saw kerf trimmed off its right and bottom edges, so the pieces fit in its usable size (see
	// `getUsableSize`)
	kerf: number;
	pieces: BoardPiece[];
};

// Pieces of the same type (wood sheets or grooved boards), finish color and thickness, cut from the same
// kind of board
export type BoardsGroup = {
	id: string;
	objectType: CutlistObjectType;
	color: string;
	thickness: number;
	// The full board of the group's type (see `getBoardStock`), its boards are this size or half of it
	size: BoardSize;
	boards: Board[];
	// Number of boards to buy, where a half board counts as 0.5
	boardsCount: number;
	// Pieces bigger than the board's usable size (keeping their grain along it), so they can't be cut from it
	unplacedPieces: CutlistRow[];
	// Area of the pieces over the area of the boards (half boards count their own area), from 0 to 1
	usage: number;
};

// A piece (or a block of strips) to pack, oriented on the board: `width` along its length, `height` along
// its width
export type PieceSize = {
	row: CutlistRow;
	width: number;
	height: number;
	strips: BoardStrip[];
};

export type BoardSize = Pick<Board, "length" | "width">;

type GetBoardsLayoutParams = {
	// One row per piece (not grouped with `groupCutlistRows`)
	rows: CutlistRow[];
	settings: BoardSettings;
};

// Lays out the pieces on as few boards as it can, in groups of the same type, color and thickness (in the
// order their first piece is listed), on the stock board of their type (melamine or grooved board). Every cut runs from edge to edge of the remaining rectangle
// (guillotine cuts, the way a panel saw cuts a board), the type's kerf is left between the pieces for the saw, and
// the pieces keep their grain along the board's length, so they're never rotated. Then every board less
// than half used becomes a half board when its pieces fit in one (see `toHalfBoard`). Pieces under
// `NARROW_PIECE_MAX_SIZE_MM` on a side are first joined into blocks, packed as one piece each (see
// `joinNarrowPieces`).
// NOTE: It's a heuristic (first fit decreasing): the biggest pieces go first, each one in the first board
//       with room for it (in its smallest free rectangle that fits), opening a new board when none has
export function getBoardsLayout({ rows, settings }: GetBoardsLayoutParams): BoardsGroup[] {
	const groupedRows = new Map<string, CutlistRow[]>();

	rows.forEach((row) => {
		const key = getGroupKey(row);
		groupedRows.set(key, [...(groupedRows.get(key) ?? []), row]);
	});

	return [...groupedRows.entries()].map(([id, groupRows]) =>
		layOutGroup({ id, rows: groupRows, settings }),
	);
}

// The part of a board the pieces are packed into: one saw kerf is trimmed off its length and its width
// (drawn along its right and bottom edges), to square the board's factory edges
export function getUsableSize(size: BoardSize, kerf: number): BoardSize {
	return { length: Math.max(0, size.length - kerf), width: Math.max(0, size.width - kerf) };
}

// Part of the board not covered by its pieces (the saw kerf included), from 0 to 1, over the board's own
// area (half the board's for a half board)
export function getBoardFreeSpace(board: Board): number {
	const piecesArea = board.pieces.reduce((total, piece) => total + getPieceArea(piece), 0);

	return 1 - piecesArea / (board.length * board.width);
}

// A number of boards, with a decimal comma for half boards, e.g. 2 -> "2", 2.5 -> "2,5"
export function formatBoardsCount(count: number): string {
	return count.toLocaleString("es", { maximumFractionDigits: 1 });
}

// --- UTILS ---

// A board used less than this (pieces' area over the board's area) is cut in half when its pieces fit
const HALF_BOARD_MAX_USAGE = 0.5;

type LayOutGroupParams = {
	id: string;
	// Never empty, and all with the same type, color and thickness
	rows: CutlistRow[];
	settings: BoardSettings;
};

function layOutGroup({ id, rows, settings }: LayOutGroupParams): BoardsGroup {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];
	const { kerf, length, width } = getBoardStock(settings, firstRow.objectType);
	const fullSize: BoardSize = { length, width };
	const usableSize = getUsableSize(fullSize, kerf);
	const { boards, unplacedPieces } = packPieces({
		kerf,
		pieces: joinNarrowPieces({ kerf, pieces: rows.map(getPieceSize), size: usableSize }),
		size: usableSize,
	});
	const finalBoards = boards.map(
		(pieces): Board =>
			toHalfBoard({ kerf, pieces, size: fullSize }) ?? {
				...fullSize,
				isHalf: false,
				kerf,
				pieces,
			},
	);

	const piecesArea = finalBoards
		.flatMap((board) => board.pieces)
		.reduce((total, piece) => total + getPieceArea(piece), 0);
	const boardsArea = finalBoards.reduce((total, board) => total + board.length * board.width, 0);

	return {
		id,
		objectType: firstRow.objectType,
		color: firstRow.color,
		thickness: firstRow.thickness,
		size: fullSize,
		boards: finalBoards,
		boardsCount: finalBoards.reduce((total, board) => total + (board.isHalf ? 0.5 : 1), 0),
		unplacedPieces,
		usage: boardsArea === 0 ? 0 : piecesArea / boardsArea,
	};
}

type ToHalfBoardParams = {
	kerf: number;
	// The pieces of a full board
	pieces: BoardPiece[];
	size: BoardSize;
};

// When the pieces use less than half of the board, they're laid out again on half a board: first cut
// across its length (so the grain still runs along the longest side), then along it. Returns the first
// half they all fit in, or `null` when the board stays whole (more used, or the pieces don't fit in a
// half, e.g. a long one). A half is exactly half the board, and its pieces are packed into its usable size
// (one kerf trimmed off it, like a full board).
function toHalfBoard({ kerf, pieces, size }: ToHalfBoardParams): Board | null {
	const piecesArea = pieces.reduce((total, piece) => total + getPieceArea(piece), 0);

	if (piecesArea >= size.length * size.width * HALF_BOARD_MAX_USAGE) return null;

	const pieceSizes = pieces.map(({ rect, row, strips }) => ({
		row,
		strips,
		width: rect.width,
		height: rect.height,
	}));
	const halfSizes: BoardSize[] = [
		{ length: size.length / 2, width: size.width },
		{ length: size.length, width: size.width / 2 },
	];

	for (const halfSize of halfSizes) {
		const result = packPieces({ kerf, pieces: pieceSizes, size: getUsableSize(halfSize, kerf) });
		const [halfPieces] = result.boards;
		const fitsInOneHalf =
			result.boards.length === 1 && result.unplacedPieces.length === 0 && halfPieces !== undefined;

		if (fitsInOneHalf) return { ...halfSize, isHalf: true, kerf, pieces: halfPieces };
	}

	return null;
}

// Rows with the same key are cut from the same boards (also used to join strips in the cutlist)
export function getGroupKey(row: CutlistRow): string {
	return JSON.stringify([row.objectType, row.color.toLowerCase(), Math.round(row.thickness)]);
}

// The board's grain runs along its length, so the piece's side along its own grain goes there. Sizes are
// rounded to the millimeter, like in the cutlist.
// NOTE: The row's grain direction is oriented like its Base and Altura (`horizontal` runs along Base)
// NOTE: Also used to join strips in the cutlist (`joinCutlistStrips`)
export function getPieceSize(row: CutlistRow): PieceSize {
	const isGrainAlongBase = row.grainDirection === "horizontal";
	const base = Math.round(row.width);
	const height = Math.round(row.height);

	return {
		row,
		width: isGrainAlongBase ? base : height,
		height: isGrainAlongBase ? height : base,
		strips: [],
	};
}
