import { useIntlayer } from "next-intlayer";

import { Box, InlineText } from "~/components/primitive";
import type { BoardSettings } from "~/features/editor-3d";

import { getBoardFreeSpace, type Board } from "../utils/boards-layout";
import { getBoardPiecesCount } from "../utils/boards-layout-strips";
import BoardPieceDrawing from "./board-piece-drawing";

type BoardDrawingProps = {
	board: Board;
	// 1-based, for its title
	number: number;
	// The full board, to draw half boards at the same scale
	settings: BoardSettings;
};

// One board of the "Tableros" modal, drawn to scale and lying down (its length, the grain, runs
// horizontally), with its pieces in place. What's not covered by a piece is waste. A half board is drawn
// at its real size, so it's narrower (cut across its length) or shorter (cut along it) than a full one.
// Its title shows how much of it is free (not covered by pieces).
function BoardDrawing({ board, number, settings }: BoardDrawingProps): React.ReactElement {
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
		width: toPercentage(board.length, settings.length),
		aspectRatio: `${board.length} / ${board.width}`,
	};

	return (
		<Box as="article">
			<InlineText className="mb-1 block text-xs text-neutral-500">
				{content.board} {number}
				{board.isHalf && ` ${content.halfBoard.value}`} · {piecesCount} {piecesLabel} ·{" "}
				{freeSpacePercentage} % {content.freeSpace}
			</InlineText>
			<Box
				className="relative overflow-hidden border border-neutral-400 bg-neutral-200"
				style={boardStyle}
			>
				{board.pieces.map((piece) => (
					<BoardPieceDrawing
						key={piece.row.id}
						board={board}
						piece={piece}
					/>
				))}
			</Box>
		</Box>
	);
}

export default BoardDrawing;

// --- UTILS ---

function toPercentage(value: number, total: number): string {
	return `${(value / total) * 100}%`;
}
