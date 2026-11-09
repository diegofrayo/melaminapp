import { parseSheetLikeProps } from "../wood-sheet/wood-sheet.parse-props";
import {
	DEFAULT_TELESCOPIC_RAIL_WIDTH_MM,
	TELESCOPIC_RAIL_WIDTHS_MM,
} from "./telescopic-rail.constants";
import type { TelescopicRailProps } from "./telescopic-rail.types";

type ParseTelescopicRailPropsParams = {
	defaults: TelescopicRailProps;
	props: Record<string, unknown>;
};

export function parseTelescopicRailProps({
	defaults,
	props,
}: ParseTelescopicRailPropsParams): TelescopicRailProps {
	const sheetLikeProps = parseSheetLikeProps({ defaults, props });

	return { ...sheetLikeProps, width: parseRailWidth(sheetLikeProps.width) };
}

// --- UTILS ---

// NOTE: Rails only come in standard widths, so any other saved width becomes the default one. It's
//       rounded first because old drags could save values like 499.9999999
function parseRailWidth(width: number): number {
	const roundedWidth = Math.round(width);

	return TELESCOPIC_RAIL_WIDTHS_MM.includes(roundedWidth)
		? roundedWidth
		: DEFAULT_TELESCOPIC_RAIL_WIDTH_MM;
}
