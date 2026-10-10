import { useSelection } from "~/features/editor-3d";

import ObjectInspector from "./object-inspector";
import ObjectsInspector from "./objects-inspector";

function SelectionInspector(): React.ReactElement | null {
	// --- HOOKS ---
	const selection = useSelection();

	if (selection.kind === "none") return null;
	if (selection.kind === "object") return <ObjectInspector object={selection.object} />;

	return (
		<ObjectsInspector
			objects={selection.objects}
			{...(selection.kind === "group" ? { group: selection.group } : {})}
		/>
	);
}

export default SelectionInspector;
