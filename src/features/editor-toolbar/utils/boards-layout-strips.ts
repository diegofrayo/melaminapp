import type { Board, BoardPiece, BoardRect, BoardSize, PieceSize } from "./boards-layout";

// A piece whose Base or Altura is under this is a strip, joined with the others into one block
export const NARROW_PIECE_MAX_SIZE_MM = 70;

type JoinNarrowPiecesParams = {
	kerf: number;
	// The pieces of one color and thickness, already oriented on the board (`getPieceSize`)
	pieces: PieceSize[];
	size: BoardSize;
};

// Joins the strips into blocks, each one packed as a single piece: the strips sit side by side along
// their narrow side, with a saw kerf between them, longest first, so the block is as long as its longest
// strip. Grain is kept: strips narrow across the board's width are stacked along it, and the ones only
// narrow along the length are stacked along the length, in other blocks. A block is closed when the next
// strip would make it bigger than the board. Strips too big for the board, and blocks of a single strip,
// stay regular pieces.
export function joinNarrowPieces({ kerf, pieces, size }: JoinNarrowPiecesParams): PieceSize[] {
	const regularPieces: PieceSize[] = [];
	const acrossStrips: PieceSize[] = [];
	const alongStrips: PieceSize[] = [];

	pieces.forEach((piece) => {
		const fitsOnBoard = piece.width <= size.length && piece.height <= size.width;

		if (fitsOnBoard && piece.height < NARROW_PIECE_MAX_SIZE_MM) acrossStrips.push(piece);
		else if (fitsOnBoard && piece.width < NARROW_PIECE_MAX_SIZE_MM) alongStrips.push(piece);
		else regularPieces.push(piece);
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
