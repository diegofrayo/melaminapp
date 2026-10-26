import type { BoardPiece, BoardRect, BoardSize, PieceSize } from "./boards-layout";
import type { CutlistRow } from "./cutlist";

// Guillotine packing of the "Tableros" modal (see `getBoardsLayout`): every cut runs from edge to edge of
// the remaining rectangle, the way a panel saw cuts a board, with the saw kerf between the pieces

type BoardState = {
	pieces: BoardPiece[];
	// Rectangles still free for pieces, left over after the cuts
	freeRects: BoardRect[];
};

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
export function packPieces({ kerf, pieces, size }: PackPiecesParams): PackPiecesReturn {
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

// --- UTILS ---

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
		strips: piece.strips,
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
