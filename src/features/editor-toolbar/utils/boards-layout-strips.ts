import type { Board, BoardPiece, BoardRect, BoardSize, PieceSize } from "./boards-layout";

// A piece is big enough to be cut on its own when it's at least this on both sides...
const SMALL_PIECE_MIN_SIDE_MM = 150;
// ...or at least this on its short side and `NARROW_PIECE_MIN_LONG_SIDE_MM` on its long one, either way
const NARROW_PIECE_MIN_SHORT_SIDE_MM = 60;
const NARROW_PIECE_MIN_LONG_SIDE_MM = 120;

type JoinSmallPiecesParams = {
	kerf: number;
	// The pieces of one color and thickness, already oriented on the board (`getPieceSize`)
	pieces: PieceSize[];
	size: BoardSize;
};

// Joins the small pieces (`isSmallPiece`, called strips here) into blocks, each one packed as a single
// piece: the strips sit side by side along their short side, with a saw kerf between them, longest
// first, so the block is as long as its longest strip. Grain is kept: strips whose short side runs
// across the board (or square ones) are stacked along the board's width, the others along its length, in
// other blocks. A block is closed when the next strip would make it bigger than the board. Strips too big
// for the board, and blocks of a single strip, stay regular pieces.
export function joinSmallPieces({ kerf, pieces, size }: JoinSmallPiecesParams): PieceSize[] {
	const regularPieces: PieceSize[] = [];
	const acrossStrips: PieceSize[] = [];
	const alongStrips: PieceSize[] = [];

	pieces.forEach((piece) => {
		const fitsOnBoard = piece.width <= size.length && piece.height <= size.width;

		if (fitsOnBoard === false || isSmallPiece(piece) === false) regularPieces.push(piece);
		else if (piece.height <= piece.width) acrossStrips.push(piece);
		else alongStrips.push(piece);
	});

	return [
		...regularPieces,
		...buildBlocks({ kerf, maxSize: size.width, strips: acrossStrips, isStackedAlongLength: false }),
		...buildBlocks({ kerf, maxSize: size.length, strips: alongStrips, isStackedAlongLength: true }),
	];
}

// Real pieces on the board: each strip of a block counts as one
export function getBoardPiecesCount(board: Board): number {
	return board.pieces.reduce((total, piece) => total + Math.max(piece.strips.length, 1), 0);
}

// Area of the real pieces, so the waste inside a block (next to its shorter strips and the saw kerf
// between them) isn't counted
export function getPieceArea(piece: Pick<BoardPiece, "rect" | "strips">): number {
	if (piece.strips.length === 0) return getRectArea(piece.rect);

	return piece.strips.reduce((total, strip) => total + getRectArea(strip.rect), 0);
}

// --- UTILS ---

// Smaller than 150 × 150 mm and than 60 × 120 mm (either way), too small to be cut on its own
function isSmallPiece(piece: PieceSize): boolean {
	const shortSide = Math.min(piece.width, piece.height);
	const longSide = Math.max(piece.width, piece.height);
	const isBigEnough =
		shortSide >= SMALL_PIECE_MIN_SIDE_MM ||
		(shortSide >= NARROW_PIECE_MIN_SHORT_SIDE_MM && longSide >= NARROW_PIECE_MIN_LONG_SIDE_MM);

	return isBigEnough === false;
}

type BuildBlocksParams = {
	kerf: number;
	// The board's side the strips are stacked along
	maxSize: number;
	strips: PieceSize[];
	// `true` when the strips are side by side along the board's length (`x`), `false` along its width (`y`)
	isStackedAlongLength: boolean;
};

function buildBlocks({ isStackedAlongLength, kerf, maxSize, strips }: BuildBlocksParams): PieceSize[] {
	const getNarrowSide = (piece: PieceSize): number =>
		isStackedAlongLength ? piece.width : piece.height;
	const getLongSide = (piece: PieceSize): number => (isStackedAlongLength ? piece.height : piece.width);
	const blocks: PieceSize[][] = [];
	let currentBlock: PieceSize[] = [];
	let currentSize = 0;

	[...strips]
		.sort((a, b) => getLongSide(b) - getLongSide(a) || getNarrowSide(b) - getNarrowSide(a))
		.forEach((strip) => {
			const nextSize = currentSize + (currentBlock.length > 0 ? kerf : 0) + getNarrowSide(strip);

			if (currentBlock.length > 0 && nextSize > maxSize) {
				blocks.push(currentBlock);
				currentBlock = [strip];
				currentSize = getNarrowSide(strip);
				return;
			}

			currentBlock.push(strip);
			currentSize = nextSize;
		});

	if (currentBlock.length > 0) blocks.push(currentBlock);

	return blocks.map((block) => toBlockPiece({ block, isStackedAlongLength, kerf }));
}

type ToBlockPieceParams = {
	// Never empty, longest strip first
	block: PieceSize[];
	isStackedAlongLength: boolean;
	kerf: number;
};

function toBlockPiece({ block, isStackedAlongLength, kerf }: ToBlockPieceParams): PieceSize {
	const [firstStrip] = block as [PieceSize, ...PieceSize[]];

	if (block.length === 1) return firstStrip;

	let offset = 0;
	const strips = block.map(({ height, row, width }) => {
		const rect: BoardRect = isStackedAlongLength
			? { x: offset, y: 0, width, height }
			: { x: 0, y: offset, width, height };
		offset += (isStackedAlongLength ? width : height) + kerf;

		return { row, rect };
	});
	const stackedSize = offset - kerf;

	return {
		row: firstStrip.row,
		width: isStackedAlongLength ? stackedSize : firstStrip.width,
		height: isStackedAlongLength ? firstStrip.height : stackedSize,
		strips,
	};
}

function getRectArea(rect: BoardRect): number {
	return rect.width * rect.height;
}
