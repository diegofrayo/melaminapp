import { useIntlayer } from "next-intlayer";

import { Box, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "./wood-sheet.constants";
import WoodSheetFinishPicker from "./wood-sheet.finish-picker";
import type { SheetLikeObject, WoodSheetProps } from "./wood-sheet.types";

function WoodSheetMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<SheetLikeObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const sharedColor = getSharedProp({ objects, prop: "color" });
	const sharedThickness = getSharedProp({ objects, prop: "thickness" });

	// --- HANDLERS ---
	function handleThicknessChange(value: number): void {
		onPropsChange({ thickness: value });
	}

	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-3 gap-2">
				<NumberInput
					label={content.thickness.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
					value={sharedThickness}
					onValueChange={handleThicknessChange}
				/>
			</Box>
			<WoodSheetFinishPicker
				selectedColor={sharedColor}
				onColorChange={handleColorChange}
			/>
		</Box>
	);
}

export default WoodSheetMultipleInspector;

// --- UTILS ---

// Value of the prop when it's the same on every object, `null` otherwise
function getSharedProp<TProp extends keyof WoodSheetProps>({
	objects,
	prop,
}: {
	objects: SheetLikeObject[];
	prop: TProp;
}): WoodSheetProps[TProp] | null {
	const firstValue = objects[0]?.props[prop] ?? null;

	return objects.every(({ props }) => props[prop] === firstValue) ? firstValue : null;
}
