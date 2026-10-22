import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import { parseNumberProp, parseStringProp } from "../parse-props";
import Text from "./text";
import { DEFAULT_TEXT_COLOR, MIN_FONT_SIZE_PX, MIN_TEXT_DIMENSION_MM } from "./text.constants";
import TextInspector from "./text.inspector";
import type { TextObject, TextProps } from "./text.types";

const textDefinition: ObjectDefinition<TextObject> = {
	type: "text",
	label: getIntlayer("text").label,
	icon: "TEXT",
	createProps: createTextProps,
	parseProps: (props) => {
		const defaults = createTextProps();

		return {
			color: parseStringProp({ fallback: defaults.color, value: props["color"] }),
			fontSize: parseNumberProp({
				fallback: defaults.fontSize,
				min: MIN_FONT_SIZE_PX,
				value: props["fontSize"],
			}),
			height: parseNumberProp({
				fallback: defaults.height,
				min: MIN_TEXT_DIMENSION_MM,
				value: props["height"],
			}),
			width: parseNumberProp({
				fallback: defaults.width,
				min: MIN_TEXT_DIMENSION_MM,
				value: props["width"],
			}),
		};
	},
	// NOTE: The text is flat, so it has no depth
	getSize: (props) => ({ x: props.width, y: props.height, z: 0 }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y }),
	resizableAxes: ["x", "y"],
	Component: Text,
	Inspector: TextInspector,
};

export default textDefinition;

// --- UTILS ---

function createTextProps(): TextProps {
	return { color: DEFAULT_TEXT_COLOR, fontSize: 300, height: 100, width: 600 };
}
