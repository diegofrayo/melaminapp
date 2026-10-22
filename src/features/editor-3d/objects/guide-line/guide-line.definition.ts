import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import GuideLine from "./guide-line";
import { DEFAULT_GUIDE_LINE_AXIS, GUIDE_LINE_AXES } from "./guide-line.constants";
import GuideLineInspector from "./guide-line.inspector";
import type { GuideLineObject } from "./guide-line.types";

const guideLineDefinition: ObjectDefinition<GuideLineObject> = {
	type: "guide-line",
	label: getIntlayer("guide-line").label,
	icon: "MEASURE_TOOL",
	createProps: () => ({ axis: DEFAULT_GUIDE_LINE_AXIS, isDepthGuide: false }),
	// NOTE: The line is infinite, so it has no box: a zero-size one at its position keeps the generic box
	//       code (placement, zoom, selection dimensions) safe, and guides are excluded from it anyway
	getSize: () => ({ x: 0, y: 0, z: 0 }),
	setSize: (props) => props,
	resizableAxes: [],
	isGuide: true,
	// NOTE: A guide without a valid axis is dropped, since its default would change where the line runs.
	//       `isDepthGuide` is optional (scenes saved before MLM-50 don't have it) and only kept on a
	//       vertical guide
	parseProps: (props) => {
		const axis = GUIDE_LINE_AXES.find((axisItem) => axisItem === props["axis"]);

		if (axis === undefined) return null;

		return { axis, isDepthGuide: axis === "y" && props["isDepthGuide"] === true };
	},
	Component: GuideLine,
	Inspector: GuideLineInspector,
};

export default guideLineDefinition;
