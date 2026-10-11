import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import MeasuringTape from "./measuring-tape";
import MeasuringTapeInspector from "./measuring-tape.inspector";
import type { MeasuringTapeObject } from "./measuring-tape.types";

const measuringTapeDefinition: ObjectDefinition<MeasuringTapeObject> = {
	type: "measuring-tape",
	label: getIntlayer("measuring-tape").label,
	icon: "MEASURING_TAPE",
	createProps: () => ({ length: 1000, labelsInterval: 100 }),
	// NOTE: The tape is a line, so it has no thickness. Its box is flat, which lets other objects
	//       snap to its ends and use it as a guide.
	getSize: (props) => ({ x: props.length, y: 0, z: 0 }),
	setSize: (props, size) => ({ ...props, length: size.x }),
	resizableAxes: ["x"],
	Component: MeasuringTape,
	Inspector: MeasuringTapeInspector,
};

export default measuringTapeDefinition;
