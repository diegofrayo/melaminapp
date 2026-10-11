import { getIntlayer } from "intlayer";

import type { ObjectDefinition } from "../object-definition.types";
import Text from "./text";
import { DEFAULT_TEXT_COLOR } from "./text.constants";
import TextInspector from "./text.inspector";
import type { TextObject } from "./text.types";

const textDefinition: ObjectDefinition<TextObject> = {
	type: "text",
	label: getIntlayer("text").label,
	icon: "TEXT",
	createProps: () => ({ color: DEFAULT_TEXT_COLOR, fontSize: 300, height: 100, width: 600 }),
	// NOTE: The text is flat, so it has no depth
	getSize: (props) => ({ x: props.width, y: props.height, z: 0 }),
	setSize: (props, size) => ({ ...props, width: size.x, height: size.y }),
	resizableAxes: ["x", "y"],
	// NOTE: The text it shows is its name
	isRenamedOnDoubleClick: true,
	Component: Text,
	Inspector: TextInspector,
};

export default textDefinition;
