import { useRef, useState } from "react";

import { Box, Button, Icon, Text } from "~/components/primitive";
import { editorCommands, editorQueries, useCanRedo, useCanUndo } from "~/features/editor-3d";

import { downloadTextFile } from "../utils/download-text-file";

const MODIFIER_KEY_LABEL = "Ctrl/⌘";

type EditorToolbarProps = {
	// Optional props
	onNewScene?: () => void;
};

function EditorToolbar({ onNewScene }: EditorToolbarProps): React.ReactElement {
	// --- HOOKS ---
	const canUndo = useCanUndo();
	const canRedo = useCanRedo();

	// --- STATES & REFS ---
	const [importError, setImportError] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	// --- HANDLERS ---
	function handleUndoClick(): void {
		editorCommands.undo();
	}

	function handleRedoClick(): void {
		editorCommands.redo();
	}

	function handleNewSceneClick(): void {
		editorCommands.clearScene();
		onNewScene?.();
	}

	function handleExportClick(): void {
		downloadTextFile({
			content: editorQueries.exportSceneFile(),
			fileName: `melamina-3d-${new Date().toISOString().slice(0, 10)}.json`,
			mimeType: "application/json",
		});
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
			setImportError(`"${file.name}" is not a valid Melamina 3D scene file.`);
		}
	}

	// --- UTILS ---
	function handleFileChangeEvent(event: React.ChangeEvent<HTMLInputElement>): void {
		handleFileChange(event).catch(() => undefined);
	}

	return (
		<Box className="flex flex-col gap-1">
			<Box className="flex items-center gap-0.5">
				<ToolbarButton
					icon="UNDO"
					isDisabled={!canUndo}
					label={`Undo (${MODIFIER_KEY_LABEL} + Z)`}
					onClick={handleUndoClick}
				/>
				<ToolbarButton
					icon="REDO"
					isDisabled={!canRedo}
					label={`Redo (${MODIFIER_KEY_LABEL} + Shift + Z)`}
					onClick={handleRedoClick}
				/>
				<span className="mx-1 h-5 w-px bg-neutral-200" />
				<ToolbarButton
					icon="FILE_PLUS"
					label="New scene (can be undone)"
					onClick={handleNewSceneClick}
				/>
				<ToolbarButton
					icon="UPLOAD"
					label="Import scene (.json)"
					onClick={handleImportClick}
				/>
				<ToolbarButton
					icon="DOWNLOAD"
					label="Export scene (.json)"
					onClick={handleExportClick}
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
			{importError !== "" && <Text className="text-xs text-red-600">{importError}</Text>}
		</Box>
	);
}

export default EditorToolbar;

// --- COMPONENTS ---

type ToolbarButtonProps = {
	icon: React.ComponentProps<typeof Icon>["icon"];
	label: string;

	// Optional props
	isDisabled?: boolean;

	// Event handlers
	onClick: () => void;
};

function ToolbarButton({
	icon,
	isDisabled = false,
	label,
	onClick,
}: ToolbarButtonProps): React.ReactElement {
	return (
		<Button
			aria-label={label}
			disabled={isDisabled}
			size="sm"
			title={label}
			variant="ghost"
			onClick={onClick}
		>
			<Icon icon={icon} />
		</Button>
	);
}
