import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";
import { copyToClipboard } from "@diegofrayo-pkg/utilities/browser/clipboard";

import { AlertDialog, Box, Button, Icon, Paragraph } from "~/components/primitive";
import type { IconName } from "~/components/primitive/icon";
import {
	editorCommands,
	editorQueries,
	useCanRedo,
	useCanUndo,
	useIsBoxSelectionActive,
	useIsMovingModeActive,
} from "~/features/editor-3d";

import { downloadTextFile } from "../utils/download-text-file";

type EditorToolbarProps = {
	// Optional props
	actions?: React.ReactNode;
	actionsErrorMessage?: string;
	exportFileName?: string;

	// Event handlers
	onNewScene?: () => void;
};

function EditorToolbar({
	actions,
	actionsErrorMessage = "",
	exportFileName,
	onNewScene,
}: EditorToolbarProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const canUndo = useCanUndo();
	const canRedo = useCanRedo();

	// --- STATES & REFS ---
	const [importError, setImportError] = useState("");
	const [isNewSceneDialogOpen, setIsNewSceneDialogOpen] = useState(false);
	const [isSceneJSONCopied, setIsSceneJSONCopied] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// --- COMPUTED STATES ---
	const errorMessage = importError === "" ? actionsErrorMessage : importError;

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

	// --- HANDLERS ---
	function handleUndoClick(): void {
		editorCommands.undo();
	}

	function handleRedoClick(): void {
		editorCommands.redo();
	}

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

	async function handleCopySceneJSONClick(): Promise<void> {
		await copyToClipboard(editorQueries.exportSceneFile());
		setIsSceneJSONCopied(true);
	}

	function handleImportClick(): void {
		fileInputRef.current?.click();
	}

	async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
		const file = event.target.files?.[0];
		event.target.value = "";

		if (file === undefined) return;

		try {
			editorCommands.importSceneFile(await file.text());
			setImportError("");
		} catch {
			setImportError(`"${file.name}" ${content.toolbar.invalidSceneFile.value}`);
		}
	}

	// --- UTILS ---
	function handleCopySceneJSONClickEvent(): void {
		handleCopySceneJSONClick().catch(() => undefined);
	}

	function handleFileChangeEvent(event: React.ChangeEvent<HTMLInputElement>): void {
		handleFileChange(event).catch(() => undefined);
	}

	return (
		<Box className="flex flex-col gap-1">
			<Box className="flex items-center gap-0.5">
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
				<span className="mx-1 h-5 w-px bg-neutral-200" />
				<InteractionModeButtons />
				<span className="mx-1 h-5 w-px bg-neutral-200" />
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
						isSceneJSONCopied
							? content.toolbar.sceneJSONCopied.value
							: content.toolbar.copySceneJSON.value
					}
					onClick={handleCopySceneJSONClickEvent}
				/>
				{actions}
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
					onChange={handleFileChangeEvent}
				/>
			</Box>
			{errorMessage !== "" && <Paragraph className="text-xs text-red-600">{errorMessage}</Paragraph>}
		</Box>
	);
}

export default EditorToolbar;

// --- COMPONENTS ---

// Toggles of the 3D view interaction modes
function InteractionModeButtons(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const isBoxSelectionActive = useIsBoxSelectionActive();
	const isMovingModeActive = useIsMovingModeActive();

	// --- HANDLERS ---
	function handleBoxSelectionClick(): void {
		editorCommands.toggleBoxSelection();
	}

	function handleMovingModeClick(): void {
		editorCommands.toggleMovingMode();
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
		</>
	);
}

type ToolbarButtonProps = {
	icon: IconName;
	label: string;

	// Optional props
	isDisabled?: boolean;

	// Toggle buttons only: whether the option is on
	isPressed?: boolean;

	// Event handlers
	onClick: () => void;
};

function ToolbarButton({
	icon,
	isDisabled = false,
	isPressed,
	label,
	onClick,
}: ToolbarButtonProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		button: cn(isPressed === true && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	return (
		<Button
			{...(isPressed === undefined ? {} : { "aria-pressed": isPressed })}
			aria-label={label}
			className={classes.button}
			disabled={isDisabled}
			size="SM"
			title={label}
			variant="GHOST"
			onClick={onClick}
		>
			<Icon name={icon} />
		</Button>
	);
}

// --- UTILS ---

// NOTE: Scenes not saved as a project yet have no name, so they are exported with the current date
function getExportFileName(name: string | undefined): string {
	const safeName = name?.replace(/[\\/:*?"<>|]/g, "-").trim() ?? "";

	return safeName === "" ? `melamina-3d-${new Date().toISOString().slice(0, 10)}` : safeName;
}
