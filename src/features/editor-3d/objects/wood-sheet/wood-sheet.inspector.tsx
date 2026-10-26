import { useIntlayer } from "next-intlayer";

import { Box, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "./wood-sheet.constants";
import WoodSheetFinishPicker from "./wood-sheet.finish-picker";
import { isSheetSwappedByRotation } from "./wood-sheet.orientation";
import type { SheetLikeObject } from "./wood-sheet.types";

function WoodSheetInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<SheetLikeObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const { color, thickness } = object.props;
	// NOTE: Ancho and Alto follow the sheet as placed (see `orientSheet`), so after some rotations they
	//       show and edit its own height and width respectively
	const isSwapped = isSheetSwappedByRotation(object.rotation);
	const widthProp = isSwapped ? "height" : "width";
	const heightProp = isSwapped ? "width" : "height";

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ [widthProp]: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ [heightProp]: value });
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
				<NumberInput
					label={content.width.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
					value={object.props[widthProp]}
					onValueChange={handleWidthChange}
				/>
				<NumberInput
					label={content.height.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
					value={object.props[heightProp]}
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

export default WoodSheetInspector;
