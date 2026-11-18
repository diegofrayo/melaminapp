import type { BoardsGroup } from "./boards-layout";
import type { CutlistRow } from "./cutlist";

// Fill color of each piece size in the "Tableros" modal, keyed by `getPieceSizeKey`
export type PieceColors = Map<string, string>;

// NOTE: The golden angle spreads consecutive hues as far apart as possible, so the first sizes (the
//       ones seen together most often) get clearly different colors
const GOLDEN_ANGLE_DEG = 137.508;

// Pastel enough for the dark text of the piece labels to stay readable on any of them
const SATURATION_PERCENTAGE = 70;
const LIGHTNESS_PERCENTAGES = [78, 68, 86] as const;

// One flat color per piece size (Base × Altura, as in the cutlist), in the order sizes first appear in
// the groups (boards, then pieces, then the pieces inside a block), so pieces with the same size have
// the same color in every board and group, and different sizes have different colors
export function getPieceColors(groups: BoardsGroup[]): PieceColors {
	const colors: PieceColors = new Map();

	groups
		.flatMap((group) => group.boards)
		.flatMap((board) => board.pieces)
		.flatMap((piece) => (piece.strips.length === 0 ? [piece.row] : piece.strips.map(({ row }) => row)))
		.forEach((row) => {
			const key = getPieceSizeKey(row);

			if (colors.has(key) === false) colors.set(key, getColor(colors.size));
		});

	return colors;
}

// Base × Altura, rounded to the millimeter as in the cutlist
export function getPieceSizeKey(row: CutlistRow): string {
	return `${Math.round(row.width)} × ${Math.round(row.height)}`;
}

// --- UTILS ---

// NOTE: The lightness changes from one color to the next too, so close hues (after many sizes) stay
//       distinguishable
function getColor(index: number): string {
	const hue = (index * GOLDEN_ANGLE_DEG) % 360;
	const lightness = LIGHTNESS_PERCENTAGES[index % LIGHTNESS_PERCENTAGES.length];

	return `hsl(${hue.toFixed(1)} ${SATURATION_PERCENTAGE}% ${lightness}%)`;
}
