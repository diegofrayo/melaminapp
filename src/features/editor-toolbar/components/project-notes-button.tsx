import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Button, Icon, Modal, Title } from "~/components/primitive";
import { editorCommands, useSceneNotes } from "~/features/editor-3d";

import ProjectNotesEditor from "./project-notes-editor";
import ProjectNotesView from "./project-notes-view";

// Bottom toolbar button that opens the project notes in a modal. The modal shows them as plain text and
// "Editar" turns them into a textarea. Closing the modal (Esc, the backdrop) discards the edit.
function ProjectNotesButton(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("project-notes");
	const notes = useSceneNotes();

	// --- STATES & REFS ---
	const [isOpen, setIsOpen] = useState(false);
	const [isEditing, setIsEditing] = useState(false);

	// --- HANDLERS ---
	function handleOpenClick(): void {
		setIsEditing(false);
		setIsOpen(true);
	}

	function handleClose(): void {
		setIsOpen(false);
	}

	function handleEditClick(): void {
		setIsEditing(true);
	}

	function handleCancel(): void {
		setIsEditing(false);
	}

	function handleSave(newNotes: string): void {
		editorCommands.setNotes(newNotes);
		setIsEditing(false);
	}

	return (
		<>
			<Button
				className="shrink-0"
				size="SM"
				variant="GHOST"
				onClick={handleOpenClick}
			>
				<Icon name="NOTES" />
				{content.button}
			</Button>
			{/* NOTE: The popup fits the viewport, the notes scroll so the buttons stay reachable */}
			<Modal
				className="flex max-h-[85dvh] w-[40rem] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
				visible={isOpen}
				onCloseHandler={handleClose}
			>
				<Title
					as="h2"
					className="text-base"
				>
					{content.title}
				</Title>
				{isEditing && (
					<ProjectNotesEditor
						notes={notes}
						onCancel={handleCancel}
						onSave={handleSave}
					/>
				)}
				{isEditing === false && (
					<ProjectNotesView
						notes={notes}
						onClose={handleClose}
						onEditClick={handleEditClick}
					/>
				)}
			</Modal>
		</>
	);
}

export default ProjectNotesButton;
