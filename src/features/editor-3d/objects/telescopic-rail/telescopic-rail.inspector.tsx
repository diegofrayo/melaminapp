import { useIntlayer } from "next-intlayer";

import { Box, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "../wood-sheet/wood-sheet.constants";
import WoodSheetFinishPicker from "../wood-sheet/wood-sheet.finish-picker";
import type { TelescopicRailObject } from "./telescopic-rail.types";
import TelescopicRailWidthSelect from "./telescopic-rail.width-select";

// Like a wood sheet's plain inspector, but the width is chosen from the standard rail widths
function TelescopicRailInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<TelescopicRailObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const { color, height, thickness, width } = object.props;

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
					value={width}
					onValueChange={handleWidthChange}
				/>
				<NumberInput
					label={content.height.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
					value={height}
					onValueChange={handleHeightChange}
				/>
				<NumberInput
					label={content.thickness.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
					value={thickness}
					onValueChange={handleThicknessChange}
				/>
			</Box>
			<WoodSheetFinishPicker
				selectedColor={color}
				onColorChange={handleColorChange}
			/>
		</Box>
	);
}

export default TelescopicRailInspector;
