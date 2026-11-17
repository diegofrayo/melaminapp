import { parseBooleanProp, parseStringProp } from "../parse-props";
import { parseSheetLikeProps } from "../wood-sheet/wood-sheet.parse-props";
import { GROOVED_BOARD_THICKNESS_MM } from "./grooved-board.constants";
import type { GroovedBoardProps } from "./grooved-board.types";

type ParseGroovedBoardPropsParams = {
	defaults: GroovedBoardProps;
	props: Record<string, unknown>;
};

// NOTE: The thickness is always `GROOVED_BOARD_THICKNESS_MM`, whatever the props say
export function parseGroovedBoardProps({
	defaults,
	props,
}: ParseGroovedBoardPropsParams): GroovedBoardProps {
	return {
		...parseSheetLikeProps({ defaults, props }),
		thickness: GROOVED_BOARD_THICKNESS_MM,
		notes: parseStringProp({ fallback: defaults.notes, value: props["notes"] }),
		services: parseStringProp({ fallback: defaults.services, value: props["services"] }),
		isExcludedFromCutlist: parseBooleanProp({
			fallback: defaults.isExcludedFromCutlist,
			value: props["isExcludedFromCutlist"],
		}),
	};
}
