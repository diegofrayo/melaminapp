import { Box } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import WoodSheetInspector from "./wood-sheet.inspector";
import { GrainDirectionSelect, WoodSheetEdgesFields } from "./wood-sheet.texture-fields";
import type { GrainDirection, WoodSheetObject, WoodSheetProps } from "./wood-sheet.types";

// NOTE: Wood sheets only. Rails and shapes keep the shared `WoodSheetInspector` (no texture)
function TexturedWoodSheetInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<WoodSheetObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { edges, grainDirection } = object.props;

	// --- HANDLERS ---
	function handleGrainDirectionChange(value: GrainDirection): void {
		onPropsChange({ grainDirection: value });
	}

	function handleEdgesChange(value: WoodSheetProps["edges"]): void {
		onPropsChange({ edges: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<WoodSheetInspector
				object={object}
				onPropsChange={onPropsChange}
			/>
			<GrainDirectionSelect
				value={grainDirection}
				onValueChange={handleGrainDirectionChange}
			/>
			<WoodSheetEdgesFields
				edges={edges}
				onEdgesChange={handleEdgesChange}
			/>
		</Box>
	);
}

export default TexturedWoodSheetInspector;
