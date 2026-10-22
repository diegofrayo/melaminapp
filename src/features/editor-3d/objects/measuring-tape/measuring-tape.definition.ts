import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import { parseNumberProp, parseOptionProp } from "../parse-props";
import MeasuringTape from "./measuring-tape";
import { LABELS_INTERVALS, MIN_TAPE_LENGTH_MM } from "./measuring-tape.constants";
import MeasuringTapeInspector from "./measuring-tape.inspector";
import type { MeasuringTapeObject, MeasuringTapeProps } from "./measuring-tape.types";

const measuringTapeDefinition: ObjectDefinition<MeasuringTapeObject> = {
	type: "measuring-tape",
	label: getIntlayer("measuring-tape").label,
	icon: "MEASURING_TAPE",
	createProps: createMeasuringTapeProps,
	parseProps: (props) => {
		const defaults = createMeasuringTapeProps();

		return {
			length: parseNumberProp({
				fallback: defaults.length,
				min: MIN_TAPE_LENGTH_MM,
				value: props["length"],
			}),
			labelsInterval: parseOptionProp({
				fallback: defaults.labelsInterval,
				options: LABELS_INTERVALS,
				value: props["labelsInterval"],
			}),
		};
	},
	// NOTE: The tape is a line, so it has no thickness. Its box is flat, which lets other objects
	//       snap to its ends and use it as a guide.
	getSize: (props) => ({ x: props.length, y: 0, z: 0 }),
	setSize: (props, size) => ({ ...props, length: size.x }),
	resizableAxes: ["x"],
	Component: MeasuringTape,
	Inspector: MeasuringTapeInspector,
};

export default measuringTapeDefinition;

// --- UTILS ---

function createMeasuringTapeProps(): MeasuringTapeProps {
	return { length: 500, labelsInterval: 100 };
}
