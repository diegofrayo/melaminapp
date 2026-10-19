import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import {
	DEFAULT_EDGE_GRAIN_DIRECTION,
	DEFAULT_GRAIN_DIRECTION,
	MELAMINE_FINISHES,
} from "./wood-sheet.constants";
import WoodSheetInspector from "./wood-sheet.inspector";
import WoodSheetMultipleInspector from "./wood-sheet.multiple-inspector";
import TexturedWoodSheet from "./wood-sheet.textured";
import type { WoodSheetEdgeFinish, WoodSheetObject } from "./wood-sheet.types";

const woodSheetDefinition: ObjectDefinition<WoodSheetObject> = {
	type: "wood-sheet",
	label: getIntlayer("wood-sheet").label,
	icon: "WOOD_SHEET",
	createProps: () => ({
		color: MELAMINE_FINISHES[0].color,
		height: 400,
		thickness: 16,
		width: 600,
		grainDirection: DEFAULT_GRAIN_DIRECTION,
		edges: {
			bottom: createEdgeFinish(),
			left: createEdgeFinish(),
			right: createEdgeFinish(),
			top: createEdgeFinish(),
		},
	}),
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Melamine sheets come in standard thicknesses, so it's only editable from the inspector
	resizableAxes: ["x", "y"],
	Component: TexturedWoodSheet,
	Inspector: WoodSheetInspector,
	MultipleInspector: WoodSheetMultipleInspector,
};

export default woodSheetDefinition;

// --- UTILS ---

// NOTE: Edges keep the plain finish color by default
function createEdgeFinish(): WoodSheetEdgeFinish {
	return { grainDirection: DEFAULT_EDGE_GRAIN_DIRECTION, isTextured: false };
}
