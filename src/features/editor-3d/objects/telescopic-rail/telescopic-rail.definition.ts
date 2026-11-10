import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "../wood-sheet/wood-sheet";
import { MELAMINE_FINISHES } from "../wood-sheet/wood-sheet.constants";
import { DEFAULT_TELESCOPIC_RAIL_WIDTH_MM } from "./telescopic-rail.constants";
import TelescopicRailInspector from "./telescopic-rail.inspector";
import TelescopicRailMultipleInspector from "./telescopic-rail.multiple-inspector";
import { parseTelescopicRailProps } from "./telescopic-rail.parse-props";
import type { TelescopicRailObject, TelescopicRailProps } from "./telescopic-rail.types";

// Drawer slide. It looks like a sheet, so it reuses its 3D component.
const telescopicRailDefinition: ObjectDefinition<TelescopicRailObject> = {
	type: "telescopic-rail",
	label: getIntlayer("telescopic-rail").label,
	icon: "TELESCOPIC_RAIL",
	createProps: createTelescopicRailProps,
	parseProps: (props) => parseTelescopicRailProps({ defaults: createTelescopicRailProps(), props }),
	// NOTE: Lying along the depth of the furniture, as it's mounted on the side of a drawer
	defaultRotation: { x: 0, y: 90, z: 0 },
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y, thickness: size.z }),
	// NOTE: Rails come in standard sizes, so they aren't resizable by dragging: the width is chosen
	//       in the inspector
	resizableAxes: [],
	// NOTE: A group can be longer or shorter than its rails, so they don't follow it along their length
	anchoredAxes: ["x"],
	Component: WoodSheet,
	Inspector: TelescopicRailInspector,
	MultipleInspector: TelescopicRailMultipleInspector,
};

export default telescopicRailDefinition;

// --- UTILS ---

function createTelescopicRailProps(): TelescopicRailProps {
	return {
		color: MELAMINE_FINISHES[0].color,
		height: 12.5,
		thickness: 12.5,
		width: DEFAULT_TELESCOPIC_RAIL_WIDTH_MM,
	};
}
