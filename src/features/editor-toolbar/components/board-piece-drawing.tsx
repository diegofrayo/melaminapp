import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, InlineText, Tooltip } from "~/components/primitive";
import { WOOD_GRAIN_TEXTURE_PATH, WOOD_GRAIN_TILE_SIZE_MM } from "~/features/editor-3d";

import type { Board, BoardPiece, BoardRect, BoardStrip } from "../utils/boards-layout";
import type { CutlistRow } from "../utils/cutlist";

type BoardPieceDrawingProps = {
	board: Board;
	piece: BoardPiece;
};

// A piece on its board, with the wood grain of the 3D view tinted by its finish color, labeled with its
// size (Base × Altura, as in the cutlist) and its name on a light chip, which are cut off when the piece
// is too small for them. Hovering it shows its cutlist description. A block of strips is drawn as one
// piece, labeled with its size on the board and its number of pieces, with each strip in place inside
// it (the board shows through the kerf between them and the waste next to the shorter ones); hovering it
// lists every strip.
function BoardPieceDrawing({ board, piece }: BoardPieceDrawingProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

	// --- COMPUTED STATES ---
	const { rect, row, strips } = piece;
	const isBlock = strips.length > 0;
	const size = isBlock ? `${rect.width} × ${rect.height}` : getRowSize(row);
	const tooltip = isBlock
		? strips.map((strip) => `${strip.row.description} (${getRowSize(strip.row)} mm)`).join("\n")
		: `${row.description} (${size} mm)`;
	const secondLabel = isBlock ? `${strips.length} ${content.piecesCount.other.value}` : row.name;
	// NOTE: Percentages of the board, so the drawing scales with the modal
	const position: React.CSSProperties = {
		...toPosition({ rect, total: { width: board.length, height: board.width } }),
		backgroundColor: isBlock ? undefined : row.color,
	};

	return (
		<Tooltip
			content={tooltip}
			side="top"
		>
			{/* NOTE: `isolate` keeps the texture's multiply blend inside the piece (over its color only) */}
			<Box
				className={cn(
					"absolute flex items-center justify-center overflow-hidden p-0.5 hover:z-10 hover:outline-2 hover:outline-sky-500",
					!isBlock && "isolate border border-black/40",
				)}
				style={position}
			>
				{isBlock ? (
					strips.map((strip) => (
						<BoardStripDrawing
							key={strip.row.id}
							piece={piece}
							strip={strip}
						/>
					))
				) : (
					<PieceTexture rect={rect} />
				)}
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
	// The block the strip is in
	piece: BoardPiece;
	strip: BoardStrip;
};

// A strip inside its block, positioned relative to it, with its own color and texture
function BoardStripDrawing({ piece, strip }: BoardStripDrawingProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const position: React.CSSProperties = {
		...toPosition({ rect: strip.rect, total: piece.rect }),
		backgroundColor: strip.row.color,
	};
	// NOTE: On the board, so its grain continues from the pieces around the block
	const boardRect: BoardRect = {
		...strip.rect,
		x: piece.rect.x + strip.rect.x,
		y: piece.rect.y + strip.rect.y,
	};

	return (
		<Box
			className="absolute isolate overflow-hidden border border-black/40"
			style={position}
		>
			<PieceTexture rect={boardRect} />
		</Box>
	);
}

type PieceTextureProps = {
	// The piece on the board, in millimeters
	rect: BoardRect;
};

// The wood grain of the 3D view, blended with the color of the element it fills
function PieceTexture({ rect }: PieceTextureProps): React.ReactElement {
	// --- HOOKS ---
	const id = useId();

	// --- COMPUTED STATES ---
	// NOTE: React ids have characters (":", "«»") that break the `url(#…)` reference of the fill
	const patternId = `board-piece-texture-${id.replace(/[^\w-]/g, "")}`;

	return (
		// NOTE: In millimeters, like the piece, so the texture keeps the 3D view's scale. The image has its
		//       grain running vertically, so it's rotated to run along the board's length, and shifted by
		//       the piece's position, so the grain continues from piece to piece as on the board they're
		//       cut from.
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
	);
}

// --- UTILS ---

// Base × Altura, as in the cutlist
function getRowSize(row: CutlistRow): string {
	return `${Math.round(row.width)} × ${Math.round(row.height)}`;
}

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
