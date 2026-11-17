import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "../wood-sheet/wood-sheet";
import { MELAMINE_FINISHES } from "../wood-sheet/wood-sheet.constants";
import { GROOVED_BOARD_THICKNESS_MM } from "./grooved-board.constants";
import GroovedBoardInspector from "./grooved-board.inspector";
import GroovedBoardMultipleInspector from "./grooved-board.multiple-inspector";
import { parseGroovedBoardProps } from "./grooved-board.parse-props";
import type { GroovedBoardObject, GroovedBoardProps } from "./grooved-board.types";

// Thin board ("Tablero ranurado"), cut like a wood sheet (it's in the cutlist and the boards layout), but
// drawn in a flat color (the plain sheet component, no wood grain) and with a fixed thickness
const groovedBoardDefinition: ObjectDefinition<GroovedBoardObject> = {
	type: "grooved-board",
	label: getIntlayer("grooved-board").label,
	icon: "GROOVED_BOARD",
	createProps: createGroovedBoardProps,
	parseProps: (props) => parseGroovedBoardProps({ defaults: createGroovedBoardProps(), props }),
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	// NOTE: The thickness is fixed, so the size along `z` is ignored
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y }),
	resizableAxes: ["x", "y"],
	Component: WoodSheet,
	Inspector: GroovedBoardInspector,
	MultipleInspector: GroovedBoardMultipleInspector,
};

export default groovedBoardDefinition;

// --- UTILS ---

function createGroovedBoardProps(): GroovedBoardProps {
	return {
		color: MELAMINE_FINISHES[0].color,
		height: 400,
		thickness: GROOVED_BOARD_THICKNESS_MM,
		width: 600,
		notes: "",
		services: "",
		isExcludedFromCutlist: false,
	};
}
