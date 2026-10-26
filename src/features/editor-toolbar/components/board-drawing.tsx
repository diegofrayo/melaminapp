import { useIntlayer } from "next-intlayer";

import { Box, InlineText, Tooltip } from "~/components/primitive";
import type { BoardSettings } from "~/features/editor-3d";

import type { Board, BoardPiece } from "../utils/boards-layout";

type BoardDrawingProps = {
	board: Board;
	// 1-based, for its title
	number: number;
	settings: BoardSettings;
};

// One board of the "Tableros" modal, drawn to scale and lying down (its length, the grain, runs
// horizontally), with its pieces in place. What's not covered by a piece is waste.
function BoardDrawing({ board, number, settings }: BoardDrawingProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

	// --- COMPUTED STATES ---
	const piecesLabel =
		board.pieces.length === 1 ? content.piecesCount.one.value : content.piecesCount.other.value;

	return (
		<Box as="article">
			<InlineText className="mb-1 block text-xs text-neutral-500">
				{content.board} {number} · {board.pieces.length} {piecesLabel}
			</InlineText>
			<Box
				className="relative w-full overflow-hidden border border-neutral-400 bg-neutral-200"
				style={{ aspectRatio: `${settings.length} / ${settings.width}` }}
			>
				{board.pieces.map((piece) => (
					<BoardPieceDrawing
						key={piece.row.id}
						piece={piece}
						settings={settings}
					/>
				))}
			</Box>
		</Box>
	);
}

export default BoardDrawing;

// --- COMPONENTS ---

type BoardPieceDrawingProps = {
	piece: BoardPiece;
	settings: BoardSettings;
};

// A piece on its board, labeled with its size (Base × Altura, as in the cutlist) and its name, which are
// cut off when the piece is too small for them. Hovering it shows its cutlist description.
function BoardPieceDrawing({ piece, settings }: BoardPieceDrawingProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { rect, row } = piece;
	const size = `${Math.round(row.width)} × ${Math.round(row.height)}`;
	// NOTE: Percentages of the board, so the drawing scales with the modal
	const position: React.CSSProperties = {
		left: toPercentage(rect.x, settings.length),
		top: toPercentage(rect.y, settings.width),
		width: toPercentage(rect.width, settings.length),
		height: toPercentage(rect.height, settings.width),
	};

	return (
		<Tooltip
			content={`${row.description} (${size} mm)`}
			side="top"
		>
			<Box
				className="absolute flex flex-col items-center justify-center overflow-hidden border border-sky-500 bg-sky-50 px-0.5 text-center text-2xs leading-tight text-sky-900 hover:bg-sky-100"
				style={position}
			>
				<InlineText className="max-w-full truncate font-medium tabular-nums">{size}</InlineText>
				<InlineText className="max-w-full truncate">{row.name}</InlineText>
			</Box>
		</Tooltip>
	);
}

// --- UTILS ---

function toPercentage(value: number, total: number): string {
	return `${(value / total) * 100}%`;
}
