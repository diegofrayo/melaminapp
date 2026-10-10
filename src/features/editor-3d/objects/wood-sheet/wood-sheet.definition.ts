import type { ObjectDefinition } from "../object-definition.types";
import WoodSheet from "./wood-sheet";
import type { WoodSheetObject } from "./wood-sheet.types";

const woodSheetDefinition: ObjectDefinition<WoodSheetObject> = {
	type: "wood-sheet",
	label: "Wood sheet",
	icon: "WOOD_SHEET",
	createProps: () => ({
		color: "#f5f5f0",
		height: 400,
		thickness: 18,
		width: 600,
	}),
	getSize: (props) => ({ x: props.width, y: props.height, z: props.thickness }),
	Component: WoodSheet,
};

export default woodSheetDefinition;
