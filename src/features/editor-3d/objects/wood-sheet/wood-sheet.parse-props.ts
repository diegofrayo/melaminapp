import { parseOpenDoorAction } from "../../actions/parse-scene-action";
import {
	isRecord,
	parseBooleanProp,
	parseNumberProp,
	parseOptionProp,
	parseStringProp,
} from "../parse-props";
import { EDGE_GRAIN_DIRECTIONS, GRAIN_DIRECTIONS, MIN_SHEET_DIMENSION_MM } from "./wood-sheet.constants";
import type { SheetEdge, SheetLikeProps, WoodSheetEdgeFinish, WoodSheetProps } from "./wood-sheet.types";

type ParsePropsParams<TProps> = {
	defaults: TProps;
	props: Record<string, unknown>;
};

// `parseProps` of every box-like object type (wood sheets, telescopic rails, shapes)
export function parseSheetLikeProps({
	defaults,
	props,
}: ParsePropsParams<SheetLikeProps>): SheetLikeProps {
	return {
		color: parseStringProp({ fallback: defaults.color, value: props["color"] }),
		height: parseDimension({ fallback: defaults.height, value: props["height"] }),
		thickness: parseDimension({ fallback: defaults.thickness, value: props["thickness"] }),
		width: parseDimension({ fallback: defaults.width, value: props["width"] }),
	};
}

// NOTE: The edges are parsed one by one, so a missing or invalid edge gets its default finish and the
//       other ones are kept
export function parseWoodSheetProps({
	defaults,
	props,
}: ParsePropsParams<WoodSheetProps>): WoodSheetProps {
	const edges = isRecord(props["edges"]) ? props["edges"] : {};
	const parseEdge = (edge: SheetEdge): WoodSheetEdgeFinish =>
		parseEdgeFinish({ fallback: defaults.edges[edge], value: edges[edge] });

	return {
		...parseSheetLikeProps({ defaults, props }),
		grainDirection: parseOptionProp({
			fallback: defaults.grainDirection,
			options: GRAIN_DIRECTIONS,
			value: props["grainDirection"],
		}),
		edges: {
			bottom: parseEdge("bottom"),
			left: parseEdge("left"),
			right: parseEdge("right"),
			top: parseEdge("top"),
		},
		notes: parseStringProp({ fallback: defaults.notes, value: props["notes"] }),
		services: parseStringProp({ fallback: defaults.services, value: props["services"] }),
		isExcludedFromCutlist: parseBooleanProp({
			fallback: defaults.isExcludedFromCutlist,
			value: props["isExcludedFromCutlist"],
		}),
		action: parseOpenDoorAction(props["action"]),
	};
}

// --- UTILS ---

type ParseValueParams<TValue> = {
	fallback: TValue;
	value: unknown;
};

function parseDimension({ fallback, value }: ParseValueParams<number>): number {
	return parseNumberProp({ fallback, min: MIN_SHEET_DIMENSION_MM, value });
}

function parseEdgeFinish({
	fallback,
	value,
}: ParseValueParams<WoodSheetEdgeFinish>): WoodSheetEdgeFinish {
	if (!isRecord(value)) return fallback;

	return {
		grainDirection: parseOptionProp({
			fallback: fallback.grainDirection,
			options: EDGE_GRAIN_DIRECTIONS,
			value: value["grainDirection"],
		}),
		isTextured: parseBooleanProp({ fallback: fallback.isTextured, value: value["isTextured"] }),
	};
}
