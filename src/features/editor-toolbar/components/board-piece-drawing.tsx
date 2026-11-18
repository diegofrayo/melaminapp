import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, InlineText, Tooltip } from "~/components/primitive";

import type { Board, BoardPiece, BoardRect, BoardStrip } from "../utils/boards-layout";
import { getPieceSizeKey, type PieceColors } from "../utils/boards-layout-colors";

type BoardPieceDrawingProps = {
	board: Board;
	colors: PieceColors;
	piece: BoardPiece;
};

// A piece on its board, filled with the flat color of its size (`getPieceColors`: pieces with the same
// Base × Altura share it), labeled with its size (Base × Altura, as in the cutlist) and its name on a
// light chip, which are cut off when the piece is too small for them. Hovering it shows its cutlist
// description. A block of strips is drawn as one piece, labeled with its size on the board and its number
// of pieces, with each strip in place inside it, in the color of its own size (the board shows through
// the kerf between them and the waste next to the shorter ones); hovering it lists every strip.
function BoardPieceDrawing({ board, colors, piece }: BoardPieceDrawingProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

	// --- COMPUTED STATES ---
	const { rect, row, strips } = piece;
	const isBlock = strips.length > 0;
	const size = isBlock ? `${rect.width} × ${rect.height}` : getPieceSizeKey(row);
	const tooltip = isBlock
		? strips.map((strip) => `${strip.row.description} (${getPieceSizeKey(strip.row)} mm)`).join("\n")
		: `${row.description} (${size} mm)`;
	const secondLabel = isBlock ? `${strips.length} ${content.piecesCount.other.value}` : row.name;
	// NOTE: Percentages of the board, so the drawing scales with the modal
	const position: React.CSSProperties = {
		...toPosition({ rect, total: { width: board.length, height: board.width } }),
		backgroundColor: isBlock ? undefined : colors.get(getPieceSizeKey(row)),
	};

	return (
		<Tooltip
			content={tooltip}
			side="top"
		>
			<Box
				className={cn(
					"absolute flex items-center justify-center overflow-hidden p-0.5 hover:z-10 hover:outline-2 hover:outline-sky-500",
					!isBlock && "border border-black/40",
				)}
				style={position}
			>
				{strips.map((strip) => (
					<BoardStripDrawing
						key={strip.row.id}
						color={colors.get(getPieceSizeKey(strip.row))}
						piece={piece}
						strip={strip}
					/>
				))}
				<Box className="relative flex max-w-full flex-col items-center rounded-sm bg-white/80 px-1 text-center text-2xs leading-tight text-neutral-900">
					<InlineText className="max-w-full truncate font-medium tabular-nums">{size}</InlineText>
					<InlineText className="max-w-full truncate">{secondLabel}</InlineText>
				</Box>
			</Box>
		</Tooltip>
	);
}

export default BoardPieceDrawing;

// --- COMPONENTS ---

type BoardStripDrawingProps = {
	// The fill color of the strip's size
	color: string | undefined;
	// The block the strip is in
	piece: BoardPiece;
	strip: BoardStrip;
};

// A strip inside its block, positioned relative to it, in the color of its own size
function BoardStripDrawing({ color, piece, strip }: BoardStripDrawingProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const position: React.CSSProperties = {
		...toPosition({ rect: strip.rect, total: piece.rect }),
		backgroundColor: color,
	};

	return (
		<Box
			className="absolute border border-black/40"
			style={position}
		/>
	);
}

// --- UTILS ---

type ToPositionParams = {
	rect: BoardRect;
	// What the rectangle is relative to: `width` along the board's length, `height` along its width
	total: Pick<BoardRect, "width" | "height">;
};

function toPosition({ rect, total }: ToPositionParams): React.CSSProperties {
	return {
		left: toPercentage(rect.x, total.width),
		top: toPercentage(rect.y, total.height),
		width: toPercentage(rect.width, total.width),
		height: toPercentage(rect.height, total.height),
	};
}

function toPercentage(value: number, total: number): string {
	return `${(value / total) * 100}%`;
}
