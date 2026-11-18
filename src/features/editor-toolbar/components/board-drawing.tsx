import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, InlineText } from "~/components/primitive";

import { getBoardFreeSpace, getUsableSize, type Board, type BoardSize } from "../utils/boards-layout";
import type { PieceColors } from "../utils/boards-layout-colors";
import { getBoardPiecesCount } from "../utils/boards-layout-strips";
import BoardPieceDrawing from "./board-piece-drawing";

type BoardDrawingProps = {
	board: Board;
	// The fill color of each piece size, shared by every board of the modal
	colors: PieceColors;
	// The full board of its group, to draw half boards at the same scale
	fullSize: BoardSize;
	// 1-based, for its title
	number: number;
};

// One board of the "Tableros" modal, drawn to scale and lying down (its length, the grain, runs
// horizontally), with its pieces in place. What's not covered by a piece is waste. A half board is drawn
// at its real size, so it's narrower (cut across its length) or shorter (cut along it) than a full one.
// Its title shows how much of it is free (not covered by pieces). Its length is written under it and its
// width on its right (rotated), as "<size> - <kerf> = <usable size>", and a dashed line marks the usable
// part the pieces are packed into (one kerf is trimmed off the right and bottom edges).
function BoardDrawing({ board, colors, fullSize, number }: BoardDrawingProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

	// --- COMPUTED STATES ---
	// NOTE: Each strip of a block counts as a piece
	const piecesCount = getBoardPiecesCount(board);
	const piecesLabel =
		piecesCount === 1 ? content.piecesCount.one.value : content.piecesCount.other.value;
	const freeSpacePercentage = Math.round(getBoardFreeSpace(board) * 100);
	// NOTE: Its width relative to a full board's (the grid cell), and its own proportions
	const boardStyle: React.CSSProperties = {
		width: toPercentage(board.length, fullSize.length),
	};
	const usableSize = getUsableSize(board, board.kerf);
	const usableAreaStyle: React.CSSProperties = {
		width: toPercentage(usableSize.length, board.length),
		height: toPercentage(usableSize.width, board.width),
	};
	const lengthLabel = formatSizeLabel({ size: board.length, kerf: board.kerf });
	const widthLabel = formatSizeLabel({ size: board.width, kerf: board.kerf });

	return (
		// NOTE: The right padding leaves room for the rotated width label, the same for full and half boards,
		//       so they keep the same scale
		<Box
			as="article"
			className="pr-5"
		>
			<InlineText className="mb-1 block text-xs text-neutral-500">
				{content.board} {number}
				{board.isHalf && ` ${content.halfBoard.value}`} · {piecesCount} {piecesLabel} ·{" "}
				{freeSpacePercentage} % {content.freeSpace}
			</InlineText>
			<Box style={boardStyle}>
				{/* NOTE: Not clipped, so the width label can sit outside the board */}
				<Box className="relative">
					<Box
						className="relative overflow-hidden border border-neutral-400 bg-neutral-200"
						style={{ aspectRatio: `${board.length} / ${board.width}` }}
					>
						<Box
							className="absolute top-0 left-0 border-r border-b border-dashed border-neutral-500"
							style={usableAreaStyle}
						/>
						{board.pieces.map((piece) => (
							<BoardPieceDrawing
								key={piece.row.id}
								board={board}
								colors={colors}
								piece={piece}
							/>
						))}
					</Box>
					<InlineText className={boardDrawingStyles.widthLabel}>{widthLabel}</InlineText>
				</Box>
				<InlineText className={boardDrawingStyles.lengthLabel}>{lengthLabel}</InlineText>
			</Box>
		</Box>
	);
}

export default BoardDrawing;

// --- STYLES ---

const boardDrawingStyles = {
	lengthLabel: cn("mt-0.5 block text-center text-xs text-neutral-500 tabular-nums"),
	// NOTE: Rotated to read from bottom to top, next to the board's right edge (outside its overflow)
	widthLabel: cn(
		"absolute top-0 left-full ml-0.5 flex h-full rotate-180 items-center justify-center text-xs whitespace-nowrap text-neutral-500 tabular-nums [writing-mode:vertical-rl]",
	),
};

// --- UTILS ---

type FormatSizeLabelParams = {
	size: number;
	kerf: number;
};

// "<size> - <kerf> = <usable size>", e.g. "2440 - 20 = 2420", in millimeters (a half board's size can
// have a decimal)
function formatSizeLabel({ kerf, size }: FormatSizeLabelParams): string {
	const usableSize = Math.max(0, size - kerf);

	return `${formatMillimeters(size)} - ${formatMillimeters(kerf)} = ${formatMillimeters(usableSize)}`;
}

function formatMillimeters(value: number): string {
	return value.toLocaleString("es", { maximumFractionDigits: 1 });
}

function toPercentage(value: number, total: number): string {
	return `${(value / total) * 100}%`;
}
