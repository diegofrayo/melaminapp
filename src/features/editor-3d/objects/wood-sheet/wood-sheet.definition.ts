import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import {
	DEFAULT_EDGE_GRAIN_DIRECTION,
	DEFAULT_GRAIN_DIRECTION,
	MELAMINE_FINISHES,
} from "./wood-sheet.constants";
import { parseWoodSheetProps } from "./wood-sheet.parse-props";
import TexturedWoodSheet from "./wood-sheet.textured";
import TexturedWoodSheetInspector from "./wood-sheet.textured-inspector";
import TexturedWoodSheetMultipleInspector from "./wood-sheet.textured-multiple-inspector";
import type { WoodSheetEdgeFinish, WoodSheetObject, WoodSheetProps } from "./wood-sheet.types";

const woodSheetDefinition: ObjectDefinition<WoodSheetObject> = {
	type: "wood-sheet",
	label: getIntlayer("wood-sheet").label,
	icon: "WOOD_SHEET",
	createProps: createWoodSheetProps,
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Melamine sheets come in standard thicknesses, so it's only editable from the inspector
	resizableAxes: ["x", "y"],
	parseProps: (props) => parseWoodSheetProps({ defaults: createWoodSheetProps(), props }),
	Component: TexturedWoodSheet,
	Inspector: TexturedWoodSheetInspector,
	MultipleInspector: TexturedWoodSheetMultipleInspector,
};

export default woodSheetDefinition;

// --- UTILS ---

function createWoodSheetProps(): WoodSheetProps {
	return {
		color: MELAMINE_FINISHES[0].color,
		height: 400,
		thickness: 15,
		width: 600,
		grainDirection: DEFAULT_GRAIN_DIRECTION,
		edges: {
			bottom: createEdgeFinish(),
			left: createEdgeFinish(),
			right: createEdgeFinish(),
			top: createEdgeFinish(),
		},
		notes: "",
		services: "",
		isExcludedFromCutlist: false,
		action: null,
	};
}

// NOTE: Edges keep the plain finish color by default
function createEdgeFinish(): WoodSheetEdgeFinish {
	return { grainDirection: DEFAULT_EDGE_GRAIN_DIRECTION, isTextured: false };
}
