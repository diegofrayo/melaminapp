"use client";

import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Paragraph, Title, Tooltip } from "~/components/primitive";

import AddObjectButtons from "./components/add-object-buttons";
import PresetsButton from "./components/presets-button";
import { FileActions, HistoryButtons, InteractionModeButtons } from "./components/scene-actions";
import ShortcutsButton from "./components/shortcuts-button";
import ToolbarSeparator from "./components/toolbar-separator";
import type { EditorToolbarVariant } from "./editor-toolbar.types";

type EditorToolbarProps = {
	// Optional props
	// NOTE: Slots filled by the page, so the toolbar doesn't depend on how projects or sessions work
	accountControls?: React.ReactNode;
	// Buttons added after the scene file actions (e.g. the viewer link), and the error of the page's actions
	actions?: React.ReactNode;
	errorMessage?: string;
	exportFileName?: string;
	projectControls?: React.ReactNode;
	projectsLink?: React.ReactNode;
	// NOTE: "template" (the editor of a template, "/templates/<id>") hides the scene file actions (and
	//       `actions`) and the "Plantillas" button
	variant?: EditorToolbarVariant;

	// Event handlers
	onNewScene?: () => void;
};

// Top bar of the editor page: app title, project and account controls, scene actions and the buttons
// to add objects. Errors are shown in a row below it.
function EditorToolbar({
	accountControls,
	actions,
	errorMessage = "",
	exportFileName,
	projectControls,
	projectsLink,
	variant = "project",
	onNewScene,
}: EditorToolbarProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");

	// --- STATES & REFS ---
	const [importError, setImportError] = useState("");

	// --- COMPUTED STATES ---
	const visibleErrorMessage = importError === "" ? errorMessage : importError;
	const isProjectEditor = variant === "project";

	// --- STYLES ---
	const classes = {
		group: cn("flex shrink-0 items-center gap-0.5"),
	};

	return (
		<header className="flex min-w-0 flex-col border-b border-neutral-200 bg-white">
			<Tooltip.Provider>
				<Box className="flex h-12 items-center gap-1 overflow-x-auto px-3">
					<Title
						as="h1"
						className="shrink-0 text-base"
					>
						{content.appTitle}
					</Title>
					<ToolbarSeparator />
					{/* NOTE: A slot that renders nothing hides its wrapper and the separator after it */}
					<Box className="peer/project flex min-w-24 items-center empty:hidden">{projectControls}</Box>
					<ToolbarSeparator className="peer-empty/project:hidden" />
					<Box className="peer/projects-link flex shrink-0 items-center empty:hidden">
						{projectsLink}
					</Box>
					<ToolbarSeparator className="peer-empty/projects-link:hidden" />
					{isProjectEditor && (
						<>
							<Box className={classes.group}>
								<FileActions
									{...(exportFileName === undefined ? {} : { exportFileName })}
									{...(onNewScene === undefined ? {} : { onNewScene })}
									onImportErrorChange={setImportError}
								/>
								{actions}
							</Box>
							<ToolbarSeparator />
						</>
					)}
					<Box className={classes.group}>
						<HistoryButtons />
					</Box>
					<ToolbarSeparator />
					<Box className={classes.group}>
						<InteractionModeButtons />
					</Box>
					<ToolbarSeparator />
					<AddObjectButtons />
					{isProjectEditor && (
						<>
							<ToolbarSeparator />
							<PresetsButton />
						</>
					)}
					<Box className="min-w-4 flex-1" />
					<ShortcutsButton />
					<ToolbarSeparator />
					<Box className="flex shrink-0 items-center gap-1">{accountControls}</Box>
				</Box>
			</Tooltip.Provider>
			{visibleErrorMessage !== "" && (
				<Paragraph className="border-t border-neutral-200 px-3 py-1 text-xs text-red-600">
					{visibleErrorMessage}
				</Paragraph>
			)}
		</header>
	);
}

export default EditorToolbar;
