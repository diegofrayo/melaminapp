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
	pieces: BoardPiece[];
};

// Pieces of the same finish color and thickness, cut from the same kind of board
export type BoardsGroup = {
	id: string;
	color: string;
	thickness: number;
	boards: Board[];
	// Pieces bigger than the board (keeping their grain along it), so they can't be cut from it
	unplacedPieces: CutlistRow[];
	// Area of the pieces over the area of the boards, from 0 to 1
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
// the pieces keep their grain along the board's length, so they're never rotated.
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

// --- UTILS ---

type BoardState = Board & {
	// Rectangles still free for pieces, left over after the cuts
	freeRects: BoardRect[];
};

type PieceSize = {
	row: CutlistRow;
	width: number;
	height: number;
};

type LayOutGroupParams = {
	id: string;
	// Never empty, and all with the same color and thickness
	rows: CutlistRow[];
	settings: BoardSettings;
};

function layOutGroup({ id, rows, settings }: LayOutGroupParams): BoardsGroup {
	const [firstRow] = rows as [CutlistRow, ...CutlistRow[]];
	const boards: BoardState[] = [];
	const unplacedPieces: CutlistRow[] = [];
	const pieces = rows.map(getPieceSize).sort(comparePieceSizes);

	pieces.forEach((piece) => {
		if (piece.width > settings.length || piece.height > settings.width) {
			unplacedPieces.push(piece.row);
			return;
		}

		const isPlaced = boards.some((board) => placePiece({ board, kerf: settings.kerf, piece }));

		if (isPlaced) return;

		const newBoard: BoardState = {
			pieces: [],
			freeRects: [{ x: 0, y: 0, width: settings.length, height: settings.width }],
		};
		placePiece({ board: newBoard, kerf: settings.kerf, piece });
		boards.push(newBoard);
	});

	const piecesArea = boards
		.flatMap((board) => board.pieces)
		.reduce((total, { rect }) => total + rect.width * rect.height, 0);
	const boardsArea = boards.length * settings.length * settings.width;

	return {
		id,
		color: firstRow.color,
		thickness: firstRow.thickness,
		boards: boards.map((board) => ({ pieces: board.pieces })),
		unplacedPieces,
		usage: boardsArea === 0 ? 0 : piecesArea / boardsArea,
	};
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
