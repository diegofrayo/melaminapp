import { Box } from "~/components/primitive";

import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import WoodSheetMultipleInspector from "./wood-sheet.multiple-inspector";
import { GrainDirectionSelect } from "./wood-sheet.texture-fields";
import type { GrainDirection, WoodSheetObject } from "./wood-sheet.types";

// NOTE: Only the face grain direction can be changed on several sheets at once; edges are per sheet
function TexturedWoodSheetMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<WoodSheetObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const sharedGrainDirection = getSharedGrainDirection(objects);

	// --- HANDLERS ---
	function handleGrainDirectionChange(value: GrainDirection): void {
		onPropsChange({ grainDirection: value });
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
