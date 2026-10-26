import { useIntlayer } from "next-intlayer";

import { Box, Checkbox } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import WoodSheetInspector from "./wood-sheet.inspector";
import WoodSheetNotesField from "./wood-sheet.notes-field";
import {
	isSheetSwappedByRotation,
	orientGrainDirection,
	orientSheetEdges,
} from "./wood-sheet.orientation";
import { GrainDirectionSelect, WoodSheetEdgesFields } from "./wood-sheet.texture-fields";
import type { GrainDirection, WoodSheetObject, WoodSheetProps } from "./wood-sheet.types";

// NOTE: Wood sheets only. Rails and shapes keep the shared `WoodSheetInspector` (no texture)
function TexturedWoodSheetInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<WoodSheetObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const { edges, grainDirection, isExcludedFromCutlist, notes } = object.props;
	// NOTE: The grain direction and the edges follow the sheet as placed, like Ancho and Alto (see
	//       `orientSheet`). The swaps are their own inverse, so they also map the edits back.
	const isSwapped = isSheetSwappedByRotation(object.rotation);

	// --- HANDLERS ---
	function handleGrainDirectionChange(value: GrainDirection): void {
		onPropsChange({ grainDirection: orientGrainDirection(value, isSwapped) });
	}

	function handleEdgesChange(value: WoodSheetProps["edges"]): void {
		onPropsChange({ edges: orientSheetEdges(value, isSwapped) });
	}

	function handleNotesChange(value: string): void {
		onPropsChange({ notes: value });
	}

	function handleIncludeInCutlistChange(checked: boolean): void {
		onPropsChange({ isExcludedFromCutlist: !checked });
	}

	return (
		<Box className="flex flex-col gap-3">
			<WoodSheetInspector
				object={object}
				onPropsChange={onPropsChange}
			/>
			<GrainDirectionSelect
				value={orientGrainDirection(grainDirection, isSwapped)}
				onValueChange={handleGrainDirectionChange}
			/>
			<WoodSheetEdgesFields
				edges={orientSheetEdges(edges, isSwapped)}
				onEdgesChange={handleEdgesChange}
			/>
			<WoodSheetNotesField
				value={notes}
				onValueChange={handleNotesChange}
			/>
			<Checkbox
				checked={!isExcludedFromCutlist}
				label={content.includeInCutlist.value}
				onCheckedChange={handleIncludeInCutlistChange}
			/>
		</Box>
	);
}

export default TexturedWoodSheetInspector;
