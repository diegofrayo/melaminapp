import { useIntlayer } from "next-intlayer";

import { useSelection } from "~/features/editor-3d";

import ObjectInspector from "./object-inspector";
import ObjectsInspector from "./objects-inspector";
import PanelSection from "./panel-section";

function SelectionInspector(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const selection = useSelection();

	if (selection.kind === "none") {
		return (
			<PanelSection
				className="border-b-0"
				title={content.inspector.noSelection.value}
			>
				{null}
			</PanelSection>
		);
	}
	if (selection.kind === "object") return <ObjectInspector object={selection.object} />;

	return (
		<ObjectsInspector
			objects={selection.objects}
			{...(selection.kind === "group" ? { group: selection.group } : {})}
		/>
	);
}

export default SelectionInspector;
