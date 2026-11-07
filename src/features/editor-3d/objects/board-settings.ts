import type { CutlistObjectType } from "./cutlist-objects";
import { isRecord, parseNumberProp } from "./parse-props";
import type { BoardSettings, BoardStock } from "./scene-object.types";

// NOTE: 2440 × 2150 mm is the melamine board the user buys, 2440 × 1850 mm the grooved one; the kerf is a
//       common panel saw blade
const DEFAULT_WOOD_SHEET_BOARD: BoardStock = { length: 2440, width: 2150, kerf: 4 };

const DEFAULT_GROOVED_BOARD: BoardStock = { length: 2440, width: 1850, kerf: 4 };

export const DEFAULT_BOARD_SETTINGS: BoardSettings = {
	...DEFAULT_WOOD_SHEET_BOARD,
	groovedBoard: DEFAULT_GROOVED_BOARD,
};

export const MIN_BOARD_SIZE_MM = 1;

// The stock board the pieces of a type are cut from
export function getBoardStock(settings: BoardSettings, objectType: CutlistObjectType): BoardStock {
	if (objectType === "grooved-board") return settings.groovedBoard;

	const { length, width, kerf } = settings;

	return { length, width, kerf };
}

// Missing or invalid settings (e.g. a scene saved before they existed, or before `groovedBoard`) get the
// defaults, one by one
export function parseBoardSettings(value: unknown): BoardSettings {
	const data = isRecord(value) ? value : {};

	return {
		...parseBoardStock({ fallback: DEFAULT_WOOD_SHEET_BOARD, value: data }),
		groovedBoard: parseBoardStock({ fallback: DEFAULT_GROOVED_BOARD, value: data["groovedBoard"] }),
	};
}

// --- UTILS ---

type ParseBoardStockParams = {
	fallback: BoardStock;
	value: unknown;
};

function parseBoardStock({ fallback, value }: ParseBoardStockParams): BoardStock {
	const data = isRecord(value) ? value : {};

	return {
		length: parseNumberProp({
			fallback: fallback.length,
			min: MIN_BOARD_SIZE_MM,
			value: data["length"],
		}),
		width: parseNumberProp({ fallback: fallback.width, min: MIN_BOARD_SIZE_MM, value: data["width"] }),
		kerf: parseNumberProp({ fallback: fallback.kerf, min: 0, value: data["kerf"] }),
	};
}
