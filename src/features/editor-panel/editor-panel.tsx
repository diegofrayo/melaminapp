"use client";

import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";

import SceneObjectsList from "./components/scene-objects-list";
import SelectionInspector from "./components/selection-inspector";

// Side panel as a row of two fixed-width columns (640px in total): the properties column, always present
// (an empty state when nothing is selected), and the objects column at the right edge. The page gives
// the rest of the width to the 3D view.
function EditorPanel(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<aside className="flex h-full min-h-0 bg-white">
			<Box
				aria-label={content.inspector.properties.value}
				className="h-full w-80 shrink-0 overflow-y-auto border-l border-neutral-200"
				role="region"
			>
				<SelectionInspector />
			</Box>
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
