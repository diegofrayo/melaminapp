import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import GuideLine from "./guide-line";
import { DEFAULT_GUIDE_LINE_AXIS, GUIDE_LINE_AXES } from "./guide-line.constants";
import GuideLineInspector from "./guide-line.inspector";
import type { GuideLineObject } from "./guide-line.types";

const guideLineDefinition: ObjectDefinition<GuideLineObject> = {
	type: "guide-line",
	label: getIntlayer("guide-line").label,
	icon: "MEASURING_TAPE",
	createProps: () => ({ axis: DEFAULT_GUIDE_LINE_AXIS }),
	// NOTE: The line is infinite, so it has no box: a zero-size one at its position keeps the generic box
	//       code (placement, zoom, selection dimensions) safe, and guides are excluded from it anyway
	getSize: () => ({ x: 0, y: 0, z: 0 }),
	setSize: (props) => props,
	resizableAxes: [],
	isGuide: true,
	isValidProps: (props) => GUIDE_LINE_AXES.some((axis) => axis === props["axis"]),
	Component: GuideLine,
	Inspector: GuideLineInspector,
};

export default guideLineDefinition;
