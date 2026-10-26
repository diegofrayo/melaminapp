import { useIntlayer } from "next-intlayer";

import { Checkbox } from "~/components/primitive";
import { editorCommands, type SceneGroup } from "~/features/editor-3d";

import PanelSection from "./panel-section";

type GroupCutlistSectionProps = {
	group: SceneGroup;
};

// "Lista de cortes" section of a group's inspector: whether the group's sheets go in the cutlist. When
// it's unchecked, none of them do, whatever their own "Incluir en la lista de cortes" says.
function GroupCutlistSection({ group }: GroupCutlistSectionProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- HANDLERS ---
	function handleIncludeInCutlistChange(checked: boolean): void {
		editorCommands.setGroupExcludedFromCutlist(group.id, !checked);
	}

	return (
		<PanelSection title={content.inspector.cutlist.value}>
			<Checkbox
				checked={!group.isExcludedFromCutlist}
				label={content.inspector.includeGroupInCutlist.value}
				onCheckedChange={handleIncludeInCutlistChange}
			/>
		</PanelSection>
	);
}

export default GroupCutlistSection;
