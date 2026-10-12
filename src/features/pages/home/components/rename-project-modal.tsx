import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Modal, Paragraph, TextInput, Title } from "~/components/primitive";
import dataClient, { type CloudProject } from "~/features/data-client";

type RenameProjectModalProps = {
	// Required props
	project: CloudProject;
	visible: boolean;

	// Event handlers
	onClose: () => void;
	onRename: (project: CloudProject) => void;
};

type RenameStatus = "idle" | "saving" | "error";

function RenameProjectModal({
	project,
	visible,
	onClose,
	onRename,
}: RenameProjectModalProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("home-page");

	// --- STATES & REFS ---
	const [name, setName] = useState(project.name);
	const [status, setStatus] = useState<RenameStatus>("idle");

	// --- COMPUTED STATES ---
	const isSaving = status === "saving";
	const isSaveDisabled = isSaving || name.trim() === "";

	// --- HANDLERS ---
	function handleNameChange(newName: string): void {
		setName(newName);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();
		renameProject().catch(handleRenameError);
	}

	function handleRenameError(): void {
		setStatus("error");
	}

	// NOTE: Discards the typed name, so the modal opens with the current name next time
	function handleClose(): void {
		setName(project.name);
		setStatus("idle");
		onClose();
	}

	// --- UTILS ---
	async function renameProject(): Promise<void> {
		const newName = name.trim();

		if (newName === project.name) {
			handleClose();
			return;
		}

		setStatus("saving");
		const renamedProject = await dataClient.cloudProjects.update(project.id, { name: newName });
		setName(renamedProject.name);
		setStatus("idle");
		onRename(renamedProject);
		onClose();
	}

	return (
		<Modal
			className="w-80 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
			visible={visible}
			onCloseHandler={handleClose}
		>
			<form
				className="flex flex-col gap-3"
				onSubmit={handleSubmit}
			>
				<Title
					as="h2"
					className="text-base"
				>
					{content.renameModal.title}
				</Title>
				<TextInput
					label={content.renameModal.name.value}
					value={name}
					onValueChange={handleNameChange}
				/>
				{status === "error" && (
					<Paragraph className="text-xs text-red-600">{content.renameModal.error}</Paragraph>
				)}
				<Box className="flex justify-end gap-2">
					<Button
						type="button"
						variant="GHOST"
						onClick={handleClose}
					>
						{content.renameModal.cancel}
					</Button>
					<Button
						disabled={isSaveDisabled}
						type="submit"
						variant="PRIMARY"
					>
						{isSaving ? content.renameModal.saving : content.renameModal.save}
					</Button>
				</Box>
			</form>
		</Modal>
	);
}

export default RenameProjectModal;
