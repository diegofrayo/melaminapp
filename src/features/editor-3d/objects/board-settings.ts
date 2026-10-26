import { isRecord, parseNumberProp } from "./parse-props";
import type { BoardSettings } from "./scene-object.types";

// NOTE: 2800 × 2070 mm is the board the user buys; the kerf is a common panel saw blade
export const DEFAULT_BOARD_SETTINGS: BoardSettings = { length: 2800, width: 2070, kerf: 4 };

export const MIN_BOARD_SIZE_MM = 1;

// Missing or invalid settings (e.g. a scene saved before they existed) get the defaults, one by one
export function parseBoardSettings(value: unknown): BoardSettings {
	const data = isRecord(value) ? value : {};

	return {
		length: parseNumberProp({
			fallback: DEFAULT_BOARD_SETTINGS.length,
			min: MIN_BOARD_SIZE_MM,
			value: data["length"],
		}),
		width: parseNumberProp({
			fallback: DEFAULT_BOARD_SETTINGS.width,
			min: MIN_BOARD_SIZE_MM,
			value: data["width"],
		}),
		kerf: parseNumberProp({ fallback: DEFAULT_BOARD_SETTINGS.kerf, min: 0, value: data["kerf"] }),
	};
}
