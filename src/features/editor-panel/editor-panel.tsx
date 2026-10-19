"use client";

import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import { useSelection } from "~/features/editor-3d";

import SceneObjectsList from "./components/scene-objects-list";
import SelectionInspector from "./components/selection-inspector";

// Side panel as a row of fixed-width columns: the properties column, only when something is selected,
// and the objects column, always at the right edge. The panel sizes itself (320px or 640px) and the
// page gives the rest of the width to the 3D view.
// NOTE: The width switch is instant (no transition), so the WebGL canvas resizes once per change
function EditorPanel(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const selection = useSelection();

	// --- COMPUTED STATES ---
	const hasSelection = selection.kind !== "none";

	return (
		<aside className="flex h-full min-h-0 bg-white">
			{hasSelection && (
				<Box
					aria-label={content.inspector.properties.value}
					className="h-full w-80 shrink-0 overflow-y-auto border-l border-neutral-200"
					role="region"
				>
					<SelectionInspector />
				</Box>
			)}
			<Box
				aria-label={content.objectsList.title.value}
				className="flex h-full min-h-0 w-80 shrink-0 flex-col border-l border-neutral-200"
				role="region"
			>
				<SceneObjectsList />
			</Box>
		</aside>
	);
}

export default EditorPanel;
