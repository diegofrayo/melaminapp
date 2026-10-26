import type { BoardSettings } from "~/features/editor-3d";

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
	// The cutlist row of the piece (one per sheet, never merged)
	row: CutlistRow;
	rect: BoardRect;
};

export type Board = {
	// Size of this board in millimeters: the full board, or half of it (see `isHalf`)
	length: number;
	width: number;
	// Half of a board (cut across or along its length), used when its pieces fit in it
	isHalf: boolean;
	pieces: BoardPiece[];
};

// Pieces of the same finish color and thickness, cut from the same kind of board
export type BoardsGroup = {
	id: string;
	color: string;
	thickness: number;
	boards: Board[];
	// Number of boards to buy, where a half board counts as 0.5
	boardsCount: number;
	// Pieces bigger than the board (keeping their grain along it), so they can't be cut from it
	unplacedPieces: CutlistRow[];
	// Area of the pieces over the area of the boards (half boards count their own area), from 0 to 1
	usage: number;
};

type GetBoardsLayoutParams = {
	// One row per piece (not grouped with `groupCutlistRows`)
	rows: CutlistRow[];
	settings: BoardSettings;
};

// Lays out the pieces on as few boards as it can, in groups of the same color and thickness (in the order
// their first piece is listed). Every cut runs from edge to edge of the remaining rectangle (guillotine
// cuts, the way a panel saw cuts a board), `settings.kerf` is left between the pieces for the saw, and
// the pieces keep their grain along the board's length, so they're never rotated. Then every board less
// than half used becomes a half board when its pieces fit in one (see `toHalfBoard`).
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

// Part of the board not covered by its pieces (the saw kerf included), from 0 to 1, over the board's own
// area (half the board's for a half board)
export function getBoardFreeSpace(board: Board): number {
	const piecesArea = board.pieces.reduce((total, { rect }) => total + getArea(rect), 0);

	return 1 - piecesArea / (board.length * board.width);
}

// A number of boards, with a decimal comma for half boards, e.g. 2 -> "2", 2.5 -> "2,5"
export function formatBoardsCount(count: number): string {
	return count.toLocaleString("es", { maximumFractionDigits: 1 });
}

// --- UTILS ---

// A board used less than this (pieces' area over the board's area) is cut in half when its pieces fit
const HALF_BOARD_MAX_USAGE = 0.5;

type BoardState = {
	pieces: BoardPiece[];
	// Rectangles still free for pieces, left over after the cuts
	freeRects: BoardRect[];
};

type PieceSize = {
	row: CutlistRow;
	width: number;
	height: number;
};

type BoardSize = Pick<Board, "length" | "width">;

type LayOutGroupParams = {
	id: string;
	// Never empty, and all with the same color and thickness
	rows: CutlistRow[];
	settings: BoardSettings;
};

function layOutGroup({ id, rows, settings }: LayOutGroupParams): BoardsGroup {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];
	const fullSize: BoardSize = { length: settings.length, width: settings.width };
	const { boards, unplacedPieces } = packPieces({
		kerf: settings.kerf,
		pieces: rows.map(getPieceSize),
		size: fullSize,
	});
	const finalBoards = boards.map(
		(pieces): Board =>
			toHalfBoard({ kerf: settings.kerf, pieces, size: fullSize }) ?? {
				...fullSize,
				isHalf: false,
				pieces,
			},
	);

	const piecesArea = finalBoards
		.flatMap((board) => board.pieces)
		.reduce((total, { rect }) => total + getArea(rect), 0);
	const boardsArea = finalBoards.reduce((total, board) => total + board.length * board.width, 0);

	return {
		id,
		color: firstRow.color,
		thickness: firstRow.thickness,
		boards: finalBoards,
		boardsCount: finalBoards.reduce((total, board) => total + (board.isHalf ? 0.5 : 1), 0),
		unplacedPieces,
		usage: boardsArea === 0 ? 0 : piecesArea / boardsArea,
	};
}

type PackPiecesParams = {
	kerf: number;
	pieces: PieceSize[];
	size: BoardSize;
};

type PackPiecesReturn = {
	// The pieces of each board
	boards: BoardPiece[][];
	unplacedPieces: CutlistRow[];
};

// First fit decreasing: the biggest pieces go first, each one in the first board with room for it,
// opening a new board when none has
function packPieces({ kerf, pieces, size }: PackPiecesParams): PackPiecesReturn {
	const boards: BoardState[] = [];
	const unplacedPieces: CutlistRow[] = [];

	[...pieces].sort(comparePieceSizes).forEach((piece) => {
		if (piece.width > size.length || piece.height > size.width) {
			unplacedPieces.push(piece.row);
			return;
		}

		const isPlaced = boards.some((board) => placePiece({ board, kerf, piece }));

		if (isPlaced) return;

		const newBoard: BoardState = {
			pieces: [],
			freeRects: [{ x: 0, y: 0, width: size.length, height: size.width }],
		};
		placePiece({ board: newBoard, kerf, piece });
		boards.push(newBoard);
	});

	return { boards: boards.map((board) => board.pieces), unplacedPieces };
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
// half, e.g. a long one). A half is exactly half the board; the saw cut that splits it isn't taken off.
function toHalfBoard({ kerf, pieces, size }: ToHalfBoardParams): Board | null {
	const piecesArea = pieces.reduce((total, { rect }) => total + getArea(rect), 0);

	if (piecesArea >= size.length * size.width * HALF_BOARD_MAX_USAGE) return null;

	const pieceSizes = pieces.map(({ rect, row }) => ({ row, width: rect.width, height: rect.height }));
	const halfSizes: BoardSize[] = [
		{ length: size.length / 2, width: size.width },
		{ length: size.length, width: size.width / 2 },
	];

	for (const halfSize of halfSizes) {
		const result = packPieces({ kerf, pieces: pieceSizes, size: halfSize });
		const [halfPieces] = result.boards;
		const fitsInOneHalf =
			result.boards.length === 1 && result.unplacedPieces.length === 0 && halfPieces !== undefined;

		if (fitsInOneHalf) return { ...halfSize, isHalf: true, pieces: halfPieces };
	}

	return null;
}

function getArea(rect: BoardRect): number {
	return rect.width * rect.height;
}

function getGroupKey(row: CutlistRow): string {
	return JSON.stringify([row.color.toLowerCase(), Math.round(row.thickness)]);
}

// The board's grain runs along its length, so the piece's side along its own grain goes there. Sizes are
// rounded to the millimeter, like in the cutlist.
// NOTE: The row's grain direction is oriented like its Base and Altura (`horizontal` runs along Base)
function getPieceSize(row: CutlistRow): PieceSize {
	const isGrainAlongBase = row.grainDirection === "horizontal";
	const base = Math.round(row.width);
	const height = Math.round(row.height);

	return { row, width: isGrainAlongBase ? base : height, height: isGrainAlongBase ? height : base };
}

// Biggest area first, then the longest side
function comparePieceSizes(a: PieceSize, b: PieceSize): number {
	const areaDifference = b.width * b.height - a.width * a.height;

	if (areaDifference !== 0) return areaDifference;

	return Math.max(b.width, b.height) - Math.max(a.width, a.height);
}

type PlacePieceParams = {
	board: BoardState;
	kerf: number;
	piece: PieceSize;
};

// Puts the piece in the top left corner of the smallest free rectangle it fits in, and splits what's left
// of that rectangle in two. Returns `false` when it doesn't fit anywhere on the board.
function placePiece({ board, kerf, piece }: PlacePieceParams): boolean {
	const freeRect = board.freeRects
		.filter((rect) => piece.width <= rect.width && piece.height <= rect.height)
		.sort((a, b) => a.width * a.height - b.width * b.height)[0];

	if (freeRect === undefined) return false;

	board.pieces.push({
		row: piece.row,
		rect: { x: freeRect.x, y: freeRect.y, width: piece.width, height: piece.height },
	});
	board.freeRects = [
		...board.freeRects.filter((rect) => rect !== freeRect),
		...splitFreeRect({ freeRect, kerf, piece }),
	];

	return true;
}

type SplitFreeRectParams = {
	freeRect: BoardRect;
	kerf: number;
	piece: PieceSize;
};

// The two rectangles left after cutting the piece out of the free rectangle: one on its right and one
// below it. The first cut runs across the side with less room left, so the other rectangle stays as big
// as possible. The saw kerf is taken from both, and empty rectangles are dropped.
function splitFreeRect({ freeRect, kerf, piece }: SplitFreeRectParams): BoardRect[] {
	const roomOnRight = freeRect.width - piece.width;
	const roomBelow = freeRect.height - piece.height;
	const isFirstCutHorizontal = roomOnRight < roomBelow;
	const right: BoardRect = {
		x: freeRect.x + piece.width + kerf,
		y: freeRect.y,
		width: roomOnRight - kerf,
		height: isFirstCutHorizontal ? piece.height : freeRect.height,
	};
	const below: BoardRect = {
		x: freeRect.x,
		y: freeRect.y + piece.height + kerf,
		width: isFirstCutHorizontal ? freeRect.width : piece.width,
		height: roomBelow - kerf,
	};

	return [right, below].filter((rect) => rect.width > 0 && rect.height > 0);
}
