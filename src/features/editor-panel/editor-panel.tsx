"use client";

import { useIntlayer } from "next-intlayer";

import { Title } from "~/components/primitive";

import EditorShortcuts from "./components/editor-shortcuts";
import EditorToolbar from "./components/editor-toolbar";
import ObjectLibrary from "./components/object-library";
import SceneObjectsList from "./components/scene-objects-list";
import SelectionInspector from "./components/selection-inspector";

type EditorPanelProps = {
	// Optional props
	// NOTE: Slots filled by the page, so the panel doesn't depend on how projects are stored
	exportFileName?: string;
	projectControls?: React.ReactNode;

	// Event handlers
	onNewScene?: () => void;
};

function EditorPanel({
	exportFileName,
	projectControls,
	onNewScene,
}: EditorPanelProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<aside className="flex h-full flex-col overflow-y-auto border-l border-neutral-200 bg-white">
			<header className="flex flex-col gap-2 border-b border-neutral-200 p-4">
				<Title className="text-base font-semibold">{content.appTitle}</Title>
				{projectControls}
				<EditorToolbar
					{...(exportFileName === undefined ? {} : { exportFileName })}
					{...(onNewScene === undefined ? {} : { onNewScene })}
				/>
			</header>
			<ObjectLibrary />
			<SceneObjectsList />
			<SelectionInspector />
			<EditorShortcuts />
		</aside>
	);
}

export default EditorPanel;
