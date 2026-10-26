import { useIntlayer } from "next-intlayer";

import { Box, Checkbox } from "~/components/primitive";

import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import WoodSheetMultipleInspector from "./wood-sheet.multiple-inspector";
import { GrainDirectionSelect } from "./wood-sheet.texture-fields";
import type { GrainDirection, WoodSheetObject } from "./wood-sheet.types";

// NOTE: Only the face grain direction and whether they're in the cutlist can be changed on several
//       sheets at once; edges and notes are per sheet
function TexturedWoodSheetMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<WoodSheetObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const sharedGrainDirection = getSharedGrainDirection(objects);
	const excludedCount = objects.filter(({ props }) => props.isExcludedFromCutlist).length;
	const areAllIncluded = excludedCount === 0;
	const areSomeExcluded = excludedCount > 0 && excludedCount < objects.length;

	// --- HANDLERS ---
	function handleGrainDirectionChange(value: GrainDirection): void {
		onPropsChange({ grainDirection: value });
	}

	// NOTE: Clicking it while the sheets differ (indeterminate) includes all of them
	function handleIncludeInCutlistChange(checked: boolean): void {
		onPropsChange({ isExcludedFromCutlist: !checked });
	}

	return (
		<Box className="flex flex-col gap-3">
			<WoodSheetMultipleInspector
				objects={objects}
				onPropsChange={onPropsChange}
			/>
			<GrainDirectionSelect
				value={sharedGrainDirection}
				onValueChange={handleGrainDirectionChange}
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

export default TexturedWoodSheetMultipleInspector;

// --- UTILS ---

// Grain direction when it's the same on every sheet, `null` otherwise
function getSharedGrainDirection(objects: WoodSheetObject[]): GrainDirection | null {
	const firstValue = objects[0]?.props.grainDirection ?? null;

	return objects.every(({ props }) => props.grainDirection === firstValue) ? firstValue : null;
}
