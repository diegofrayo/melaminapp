import { Box } from "~/components/primitive";

import type { MultipleObjectsInspectorProps } from "../object-definition.types";
import WoodSheetMultipleInspector from "../wood-sheet/wood-sheet.multiple-inspector";
import type { TelescopicRailObject } from "./telescopic-rail.types";
import TelescopicRailWidthSelect from "./telescopic-rail.width-select";

function TelescopicRailMultipleInspector({
	objects,
	onPropsChange,
}: MultipleObjectsInspectorProps<TelescopicRailObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const sharedWidth = getSharedWidth(objects);

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-3 gap-2">
				<TelescopicRailWidthSelect
					value={sharedWidth}
					onValueChange={handleWidthChange}
				/>
			</Box>
			<WoodSheetMultipleInspector
				objects={objects}
				onPropsChange={onPropsChange}
			/>
		</Box>
	);
}

export default TelescopicRailMultipleInspector;

// --- UTILS ---

// Width when it's the same on every rail, `null` otherwise
function getSharedWidth(objects: TelescopicRailObject[]): number | null {
	const firstWidth = objects[0]?.props.width ?? null;

	return objects.every(({ props }) => props.width === firstWidth) ? firstWidth : null;
}
