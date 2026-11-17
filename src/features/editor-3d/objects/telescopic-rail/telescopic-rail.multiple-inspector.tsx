import { useIntlayer } from "next-intlayer";

import { Box, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "../wood-sheet/wood-sheet.constants";
import WoodSheetFinishPicker from "../wood-sheet/wood-sheet.finish-picker";
import { getSharedProp, haveSameSize } from "../wood-sheet/wood-sheet.shared-props";
import type { TelescopicRailObject } from "./telescopic-rail.types";
import TelescopicRailWidthSelect from "./telescopic-rail.width-select";

// NOTE: The height is shown only when every rail has the same width, height and thickness
function TelescopicRailMultipleInspector({
	canEditSize,
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<TelescopicRailObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const sharedColor = getSharedProp({ objects, prop: "color" });
	const sharedWidth = getSharedProp({ objects, prop: "width" });
	const sharedHeight = getSharedProp({ objects, prop: "height" });
	const sharedThickness = getSharedProp({ objects, prop: "thickness" });
	const isSizeEditable = canEditSize && haveSameSize(objects);

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ height: value });
	}

	function handleThicknessChange(value: number): void {
		onPropsChange({ thickness: value });
	}

	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-3 gap-2">
				<TelescopicRailWidthSelect
					value={sharedWidth}
					onValueChange={handleWidthChange}
				/>
				{isSizeEditable && (
					<NumberInput
						label={content.height.value}
						min={MIN_SHEET_DIMENSION_MM}
						formatHint={formatCentimeters}
						unit="mm"
						value={sharedHeight}
						onValueChange={handleHeightChange}
					/>
				)}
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

export default TelescopicRailMultipleInspector;
