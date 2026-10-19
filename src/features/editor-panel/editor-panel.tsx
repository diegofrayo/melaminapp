"use client";

import EditorShortcuts from "./components/editor-shortcuts";
import SceneObjectsList from "./components/scene-objects-list";
import SelectionInspector from "./components/selection-inspector";

function EditorPanel(): React.ReactElement {
	return (
		<aside className="flex h-full flex-col overflow-y-auto border-l border-neutral-200 bg-white">
			<SceneObjectsList />
			<SelectionInspector />
			<EditorShortcuts />
		</aside>
	);
}

export default EditorPanel;
