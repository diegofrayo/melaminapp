import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import WoodSheetFinishPicker from "./wood-sheet.finish-picker";
import type { SheetLikeObject } from "./wood-sheet.types";

function WoodSheetMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<SheetLikeObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const firstColor = objects[0]?.props.color ?? null;
	const sharedColor = objects.every(({ props }) => props.color === firstColor) ? firstColor : null;

	// --- HANDLERS ---
	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	return (
		<WoodSheetFinishPicker
			selectedColor={sharedColor}
			onColorChange={handleColorChange}
		/>
	);
}

export default WoodSheetMultipleInspector;
