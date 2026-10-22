import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "../wood-sheet/wood-sheet";
import { MELAMINE_FINISHES } from "../wood-sheet/wood-sheet.constants";
import WoodSheetInspector from "../wood-sheet/wood-sheet.inspector";
import WoodSheetMultipleInspector from "../wood-sheet/wood-sheet.multiple-inspector";
import { parseSheetLikeProps } from "../wood-sheet/wood-sheet.parse-props";
import type { TelescopicRailObject, TelescopicRailProps } from "./telescopic-rail.types";

// Drawer slide. It looks and behaves like a sheet, so it reuses its 3D component and inspectors.
const telescopicRailDefinition: ObjectDefinition<TelescopicRailObject> = {
	type: "telescopic-rail",
	label: getIntlayer("telescopic-rail").label,
	icon: "TELESCOPIC_RAIL",
	createProps: createTelescopicRailProps,
	parseProps: (props) => parseSheetLikeProps({ defaults: createTelescopicRailProps(), props }),
	// NOTE: Lying along the depth of the furniture, as it's mounted on the side of a drawer
	defaultRotation: { x: 0, y: 90, z: 0 },
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Rails come in standard heights and thicknesses, so only their length is resizable by dragging
	resizableAxes: ["x"],
	Component: WoodSheet,
	Inspector: WoodSheetInspector,
	MultipleInspector: WoodSheetMultipleInspector,
};

export default telescopicRailDefinition;

// --- UTILS ---

function createTelescopicRailProps(): TelescopicRailProps {
	return {
		color: MELAMINE_FINISHES[0].color,
		height: 12.5,
		thickness: 12.5,
		width: 500,
	};
}
