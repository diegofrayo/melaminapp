import { useIntlayer } from "next-intlayer";

import { Box, Checkbox, NumberInput } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_SHEET_DIMENSION_MM } from "../wood-sheet/wood-sheet.constants";
import WoodSheetFinishPicker from "../wood-sheet/wood-sheet.finish-picker";
import WoodSheetTextAreaField from "../wood-sheet/wood-sheet.text-area-field";
import type { GroovedBoardObject } from "./grooved-board.types";

// Like a wood sheet's inspector, with the thickness read-only and no grain direction or edges
function GroovedBoardInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<GroovedBoardObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const { color, height, isExcludedFromCutlist, notes, services, thickness, width } = object.props;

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

	function handleNotesChange(value: string): void {
		onPropsChange({ notes: value });
	}

	function handleServicesChange(value: string): void {
		onPropsChange({ services: value });
	}

	function handleIncludeInCutlistChange(checked: boolean): void {
		onPropsChange({ isExcludedFromCutlist: !checked });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-3 gap-2">
				<NumberInput
					label={content.width.value}
					min={MIN_SHEET_DIMENSION_MM}
					formatHint={formatCentimeters}
					unit="mm"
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
					readOnly
					formatHint={formatCentimeters}
					unit="mm"
					value={thickness}
					onValueChange={ignoreValueChange}
				/>
			</Box>
			<WoodSheetFinishPicker
				selectedColor={color}
				onColorChange={handleColorChange}
			/>
			<WoodSheetTextAreaField
				label={content.notes.value}
				placeholder={content.notesPlaceholder.value}
				value={notes}
				onValueChange={handleNotesChange}
			/>
			<WoodSheetTextAreaField
				label={content.services.value}
				placeholder={content.servicesPlaceholder.value}
				value={services}
				onValueChange={handleServicesChange}
			/>
			<Checkbox
				checked={!isExcludedFromCutlist}
				label={content.includeInCutlist.value}
				onCheckedChange={handleIncludeInCutlistChange}
			/>
		</Box>
	);
}

export default GroovedBoardInspector;

// --- UTILS ---

// NOTE: The thickness input is read-only, so it never changes
function ignoreValueChange(): void {
	return;
}
