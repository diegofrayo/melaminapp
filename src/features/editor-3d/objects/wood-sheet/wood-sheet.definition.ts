import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "./wood-sheet";
import { MELAMINE_FINISHES } from "./wood-sheet.constants";
import WoodSheetInspector from "./wood-sheet.inspector";
import WoodSheetMultipleInspector from "./wood-sheet.multiple-inspector";
import type { WoodSheetObject } from "./wood-sheet.types";

const woodSheetDefinition: ObjectDefinition<WoodSheetObject> = {
	type: "wood-sheet",
	label: getIntlayer("wood-sheet").label,
	icon: "WOOD_SHEET",
	createProps: () => ({
		color: MELAMINE_FINISHES[0].color,
		height: 400,
		thickness: 18,
		width: 600,
	}),
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Melamine sheets come in standard thicknesses, so it's only editable from the inspector
	resizableAxes: ["x", "y"],
	Component: WoodSheet,
	Inspector: WoodSheetInspector,
	MultipleInspector: WoodSheetMultipleInspector,
};

export default woodSheetDefinition;
