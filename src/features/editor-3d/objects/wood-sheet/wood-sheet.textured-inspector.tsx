import { useIntlayer } from "next-intlayer";

import { Box, Checkbox } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import WoodSheetInspector from "./wood-sheet.inspector";
import WoodSheetTextAreaField from "./wood-sheet.text-area-field";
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
	const { edges, grainDirection, isExcludedFromCutlist, notes, services } = object.props;

	// --- HANDLERS ---
	function handleGrainDirectionChange(value: GrainDirection): void {
		onPropsChange({ grainDirection: value });
	}

	function handleEdgesChange(value: WoodSheetProps["edges"]): void {
		onPropsChange({ edges: value });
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

export default TexturedWoodSheetInspector;
