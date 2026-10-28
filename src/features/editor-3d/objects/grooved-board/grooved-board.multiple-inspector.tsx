import { useIntlayer } from "next-intlayer";

import { Box, Checkbox } from "~/components/primitive";

import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import WoodSheetFinishPicker from "../wood-sheet/wood-sheet.finish-picker";
import type { GroovedBoardObject } from "./grooved-board.types";

// NOTE: Only the finish and whether they're in the cutlist can be changed on several boards at once; the
//       thickness is fixed and the notes are per board
function GroovedBoardMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<GroovedBoardObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const firstColor = objects[0]?.props.color ?? null;
	const sharedColor = objects.every(({ props }) => props.color === firstColor) ? firstColor : null;
	const excludedCount = objects.filter(({ props }) => props.isExcludedFromCutlist).length;
	const areAllIncluded = excludedCount === 0;
	const areSomeExcluded = excludedCount > 0 && excludedCount < objects.length;

	// --- HANDLERS ---
	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	// NOTE: Clicking it while the boards differ (indeterminate) includes all of them
	function handleIncludeInCutlistChange(checked: boolean): void {
		onPropsChange({ isExcludedFromCutlist: !checked });
	}

	return (
		<Box className="flex flex-col gap-3">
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
