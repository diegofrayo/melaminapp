import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, InlineText, Tooltip } from "~/components/primitive";
import {
	WOOD_GRAIN_TEXTURE_PATH,
	WOOD_GRAIN_TILE_SIZE_MM,
	type BoardSettings,
} from "~/features/editor-3d";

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

// A piece on its board, with the wood grain of the 3D view tinted by its finish color, labeled with its
// size (Base × Altura, as in the cutlist) and its name on a light chip, which are cut off when the piece
// is too small for them. Hovering it shows its cutlist description.
function BoardPieceDrawing({ piece, settings }: BoardPieceDrawingProps): React.ReactElement {
	// --- HOOKS ---
	const id = useId();

	// --- COMPUTED STATES ---
	const { rect, row } = piece;
	// NOTE: React ids have characters (":", "«»") that break the `url(#…)` reference of the fill
	const patternId = `board-piece-texture-${id.replace(/[^\w-]/g, "")}`;
	const size = `${Math.round(row.width)} × ${Math.round(row.height)}`;
	// NOTE: Percentages of the board, so the drawing scales with the modal
	const position: React.CSSProperties = {
		left: toPercentage(rect.x, settings.length),
		top: toPercentage(rect.y, settings.width),
		width: toPercentage(rect.width, settings.length),
		height: toPercentage(rect.height, settings.width),
		backgroundColor: row.color,
	};

	return (
		<Tooltip
			content={`${row.description} (${size} mm)`}
			side="top"
		>
			{/* NOTE: `isolate` keeps the texture's multiply blend inside the piece (over its color only) */}
			<Box
				className="absolute isolate flex items-center justify-center overflow-hidden border border-black/40 p-0.5 hover:z-10 hover:outline-2 hover:outline-sky-500"
				style={position}
			>
				{/* NOTE: In millimeters, like the piece, so the texture keeps the 3D view's scale. The image has
				          its grain running vertically, so it's rotated to run along the board's length, and
				          shifted by the piece's position, so the grain continues from piece to piece as on the
				          board they're cut from. */}
				<svg
					aria-hidden="true"
					className="absolute inset-0 size-full mix-blend-multiply"
					preserveAspectRatio="none"
					viewBox={`0 0 ${rect.width} ${rect.height}`}
				>
					<defs>
						<pattern
							height={WOOD_GRAIN_TILE_SIZE_MM}
							id={patternId}
							patternTransform={`translate(${-rect.x} ${-rect.y}) rotate(90)`}
							patternUnits="userSpaceOnUse"
							width={WOOD_GRAIN_TILE_SIZE_MM}
						>
							<image
								height={WOOD_GRAIN_TILE_SIZE_MM}
								href={WOOD_GRAIN_TEXTURE_PATH}
								preserveAspectRatio="none"
								width={WOOD_GRAIN_TILE_SIZE_MM}
							/>
						</pattern>
					</defs>
					<rect
						fill={`url(#${patternId})`}
						height={rect.height}
						width={rect.width}
					/>
				</svg>
				<Box className="relative flex max-w-full flex-col items-center rounded-sm bg-white/80 px-1 text-center text-2xs leading-tight text-neutral-900">
					<InlineText className="max-w-full truncate font-medium tabular-nums">{size}</InlineText>
					<InlineText className="max-w-full truncate">{row.name}</InlineText>
				</Box>
			</Box>
		</Tooltip>
	);
}

// --- UTILS ---

function toPercentage(value: number, total: number): string {
	return `${(value / total) * 100}%`;
}
