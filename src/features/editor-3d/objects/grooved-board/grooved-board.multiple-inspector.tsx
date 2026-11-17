import { useIntlayer } from "next-intlayer";

import { Box, Checkbox, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "../wood-sheet/wood-sheet.constants";
import WoodSheetFinishPicker from "../wood-sheet/wood-sheet.finish-picker";
import { getSharedProp, haveSameSize } from "../wood-sheet/wood-sheet.shared-props";
import type { GroovedBoardObject } from "./grooved-board.types";

// NOTE: The finish and whether they're in the cutlist can be changed on several boards at once, and the
//       width and height too when every board has the same size; the thickness is fixed and the notes and
//       services are per board
function GroovedBoardMultipleInspector({
	canEditSize,
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<GroovedBoardObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const sharedColor = getSharedProp({ objects, prop: "color" });
	const sharedWidth = getSharedProp({ objects, prop: "width" });
	const sharedHeight = getSharedProp({ objects, prop: "height" });
	const sharedThickness = getSharedProp({ objects, prop: "thickness" });
	const isSizeEditable = canEditSize && haveSameSize(objects);
	const excludedCount = objects.filter(({ props }) => props.isExcludedFromCutlist).length;
	const areAllIncluded = excludedCount === 0;
	const areSomeExcluded = excludedCount > 0 && excludedCount < objects.length;

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ height: value });
	}

	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	// NOTE: Clicking it while the boards differ (indeterminate) includes all of them
	function handleIncludeInCutlistChange(checked: boolean): void {
		onPropsChange({ isExcludedFromCutlist: !checked });
	}

	return (
		<Box className="flex flex-col gap-3">
			{isSizeEditable && (
				<Box className="grid grid-cols-3 gap-2">
					<NumberInput
						label={content.width.value}
						min={MIN_SHEET_DIMENSION_MM}
						formatHint={formatCentimeters}
						unit="mm"
						value={sharedWidth}
						onValueChange={handleWidthChange}
					/>
					<NumberInput
						label={content.height.value}
						min={MIN_SHEET_DIMENSION_MM}
						formatHint={formatCentimeters}
						unit="mm"
						value={sharedHeight}
						onValueChange={handleHeightChange}
					/>
					<NumberInput
						label={content.thickness.value}
						readOnly
						formatHint={formatCentimeters}
						unit="mm"
						value={sharedThickness}
						onValueChange={ignoreValueChange}
					/>
				</Box>
			)}
			<WoodSheetFinishPicker
				selectedColor={sharedColor}
				onColorChange={handleColorChange}
			/>
			<Checkbox
				checked={areAllIncluded}
				indeterminate={areSomeExcluded}
				label={content.includeInCutlist.value}
				onCheckedChange={handleIncludeInCutlistChange}
			/>
		</Box>
	);
}

export default GroovedBoardMultipleInspector;

// --- UTILS ---

// NOTE: The thickness input is read-only, so it never changes
function ignoreValueChange(): void {
	return;
}
