import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { AlertDialog } from "~/components/primitive";
import {
	editorCommands,
	editorQueries,
	useCanRedo,
	useCanUndo,
	useIsBoxSelectionActive,
	useIsMeasureToolActive,
	useIsMovingModeActive,
} from "~/features/editor-3d";

import { downloadTextFile } from "../utils/download-text-file";
import ToolbarButton from "./toolbar-button";

// Undo and redo
export function HistoryButtons(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");
	const canUndo = useCanUndo();
	const canRedo = useCanRedo();

	// --- HANDLERS ---
	function handleUndoClick(): void {
		editorCommands.undo();
	}

	function handleRedoClick(): void {
		editorCommands.redo();
	}

	return (
		<>
			<ToolbarButton
				icon="UNDO"
				isDisabled={!canUndo}
				label={content.toolbar.undo.value}
				onClick={handleUndoClick}
			/>
			<ToolbarButton
				icon="REDO"
				isDisabled={!canRedo}
				label={content.toolbar.redo.value}
				onClick={handleRedoClick}
			/>
		</>
	);
}

// Toggles of the 3D view interaction modes
export function InteractionModeButtons(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");
	const isBoxSelectionActive = useIsBoxSelectionActive();
	const isMovingModeActive = useIsMovingModeActive();
	const isMeasureToolActive = useIsMeasureToolActive();

	// --- HANDLERS ---
	function handleBoxSelectionClick(): void {
		editorCommands.toggleBoxSelection();
	}

	function handleMovingModeClick(): void {
		editorCommands.toggleMovingMode();
	}

	function handleMeasureToolClick(): void {
		editorCommands.toggleMeasureTool();
	}

	return (
		<>
			<ToolbarButton
				icon="BOX_SELECTION"
				isPressed={isBoxSelectionActive}
				label={content.toolbar.boxSelection.value}
				onClick={handleBoxSelectionClick}
			/>
			<ToolbarButton
				icon="MOVE"
				isPressed={isMovingModeActive}
				label={content.toolbar.movingMode.value}
				onClick={handleMovingModeClick}
			/>
			<ToolbarButton
				icon="MEASURING_TAPE"
				isPressed={isMeasureToolActive}
				label={content.toolbar.measureTool.value}
				onClick={handleMeasureToolClick}
			/>
		</>
	);
}

type FileActionsProps = {
	// Optional props
	exportFileName?: string;

	// Event handlers
	// NOTE: Empty string when the last import succeeded
	onImportErrorChange: (message: string) => void;
	onNewScene?: () => void;
};

// New, import, export and copy the scene as JSON
export function FileActions({
	exportFileName,
	onImportErrorChange,
	onNewScene,
}: FileActionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");

	// --- STATES & REFS ---
	const [isNewSceneDialogOpen, setIsNewSceneDialogOpen] = useState(false);
	const [isSceneJSONCopied, setIsSceneJSONCopied] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// --- HANDLERS ---
	function handleNewSceneClick(): void {
		setIsNewSceneDialogOpen(true);
	}

	// NOTE: When the page handles the new scene (e.g. opening a new project), the current scene isn't
	//       cleared, otherwise its autosave could store an empty draft over the current project
	function handleNewSceneConfirm(): void {
		if (onNewScene === undefined) {
			editorCommands.clearScene();
		} else {
			onNewScene();
		}
	}

	function handleExportClick(): void {
		downloadTextFile({
			content: editorQueries.exportSceneFile(),
			fileName: `${getExportFileName(exportFileName)}.json`,
			mimeType: "application/json",
		});
	}

	function handleCopySceneJSONClick(): void {
		copySceneJSON().catch(() => undefined);
	}

	function handleImportClick(): void {
		fileInputRef.current?.click();
	}

	function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): void {
		importSceneFile(event).catch(() => undefined);
	}

	// --- UTILS ---
	async function copySceneJSON(): Promise<void> {
		await copyToClipboard(editorQueries.exportSceneFile());
		setIsSceneJSONCopied(true);
	}

	async function importSceneFile(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
		const file = event.target.files?.[0];
		event.target.value = "";

		if (file === undefined) return;

		try {
			editorCommands.importSceneFile(await file.text());
			onImportErrorChange("");
		} catch {
			onImportErrorChange(`"${file.name}" ${content.toolbar.invalidSceneFile.value}`);
		}
	}

	// --- EFFECTS ---
	useEffect(
		function resetSceneJSONCopiedFeedback() {
			if (!isSceneJSONCopied) return undefined;

			const timeoutId = window.setTimeout(() => {
				setIsSceneJSONCopied(false);
			}, 2000);

			return (): void => {
				window.clearTimeout(timeoutId);
			};
		},
		[isSceneJSONCopied],
	);

	return (
		<>
			<ToolbarButton
				icon="FILE_PLUS"
				label={content.toolbar.newScene.value}
				onClick={handleNewSceneClick}
			/>
			<ToolbarButton
				icon="UPLOAD"
				label={content.toolbar.importScene.value}
				onClick={handleImportClick}
			/>
			<ToolbarButton
				icon="DOWNLOAD"
				label={content.toolbar.exportScene.value}
				onClick={handleExportClick}
			/>
			<ToolbarButton
				icon={isSceneJSONCopied ? "CHECK" : "COPY"}
				label={
					isSceneJSONCopied ? content.toolbar.sceneJSONCopied.value : content.toolbar.copySceneJSON.value
				}
				onClick={handleCopySceneJSONClick}
			/>
			<AlertDialog
				cancelLabel={content.toolbar.newSceneDialog.cancel.value}
				confirmButtonClassName="bg-red-600 hover:bg-red-700"
				cancelButtonClassName="shrink-0 flex-none"
				confirmLabel={content.toolbar.newSceneDialog.confirm.value}
				description={content.toolbar.newSceneDialog.description.value}
				open={isNewSceneDialogOpen}
				title={content.toolbar.newSceneDialog.title.value}
				onConfirm={handleNewSceneConfirm}
				onOpenChange={setIsNewSceneDialogOpen}
			/>
			<input
				ref={fileInputRef}
				accept="application/json,.json"
				aria-hidden
				className="hidden"
				tabIndex={-1}
				type="file"
				onChange={handleFileChange}
			/>
		</>
	);
}

// --- UTILS ---

// NOTE: Scenes not saved as a project yet have no name, so they are exported with the current date
function getExportFileName(name: string | undefined): string {
	const safeName = name?.replace(/[\\/:*?"<>|]/g, "-").trim() ?? "";

	return safeName === "" ? `melaminapp-${new Date().toISOString().slice(0, 10)}` : safeName;
}
