import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "../wood-sheet/wood-sheet";
import { MELAMINE_FINISHES } from "../wood-sheet/wood-sheet.constants";
import WoodSheetInspector from "../wood-sheet/wood-sheet.inspector";
import WoodSheetMultipleInspector from "../wood-sheet/wood-sheet.multiple-inspector";
import type { ShapeObject } from "./shape.types";

// Generic box. It looks like a sheet, so it reuses its 3D component and inspectors.
const shapeDefinition: ObjectDefinition<ShapeObject> = {
	type: "shape",
	label: getIntlayer("shape").label,
	icon: "SHAPE",
	createProps: () => ({
		color: MELAMINE_FINISHES[0].color,
		height: 400,
		thickness: 200,
		width: 200,
	}),
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Unlike a sheet, its thickness is free, so it's also resizable by dragging
	resizableAxes: ["x", "y", "z"],
	Component: WoodSheet,
	Inspector: WoodSheetInspector,
	MultipleInspector: WoodSheetMultipleInspector,
};

export default shapeDefinition;
