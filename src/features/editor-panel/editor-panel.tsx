"use client";

import { useIntlayer } from "next-intlayer";

import { Box, Title } from "~/components/primitive";

import EditorShortcuts from "./components/editor-shortcuts";
import EditorToolbar from "./components/editor-toolbar";
import ObjectLibrary from "./components/object-library";
import SceneObjectsList from "./components/scene-objects-list";
import SelectionInspector from "./components/selection-inspector";

type EditorPanelProps = {
	// Optional props
	// NOTE: Slots filled by the page, so the panel doesn't depend on how projects are stored
	accountControls?: React.ReactNode;
	exportFileName?: string;
	projectControls?: React.ReactNode;
	// Buttons added to the toolbar, after the export button, and the error of their actions
	toolbarActions?: React.ReactNode;
	toolbarErrorMessage?: string;

	// Event handlers
	onNewScene?: () => void;
};

function EditorPanel({
	accountControls,
	exportFileName,
	projectControls,
	toolbarActions,
	toolbarErrorMessage,
	onNewScene,
}: EditorPanelProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<aside className="flex h-full flex-col overflow-y-auto border-l border-neutral-200 bg-white">
			<header className="flex flex-col gap-2 border-b border-neutral-200 p-4">
				<Box className="flex items-center justify-between gap-2">
					<Title
						as="h1"
						className="shrink-0 text-base"
					>
						{content.appTitle}
					</Title>
					{accountControls}
				</Box>
				{projectControls}
				<EditorToolbar
					actions={toolbarActions}
					{...(toolbarErrorMessage === undefined ? {} : { actionsErrorMessage: toolbarErrorMessage })}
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
