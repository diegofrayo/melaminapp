import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Modal, Paragraph, TextInput, Title } from "~/components/primitive";

type TemplateNameModalProps = {
	// Required props
	errorMessage: string;
	initialName: string;
	submitLabel: string;
	title: string;
	visible: boolean;

	// Event handlers
	onClose: () => void;
	// NOTE: Rejects when the name couldn't be saved, so the modal shows `errorMessage` and stays open
	onSubmit: (name: string) => Promise<void>;
};

type SubmitStatus = "idle" | "saving" | "error";

// Asks for the name of a template, to create it or to rename it
function TemplateNameModal({
	errorMessage,
	initialName,
	submitLabel,
	title,
	visible,
	onClose,
	onSubmit,
}: TemplateNameModalProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("templates-page");

	// --- STATES & REFS ---
	const [name, setName] = useState(initialName);
	const [status, setStatus] = useState<SubmitStatus>("idle");

	// --- COMPUTED STATES ---
	const isSaving = status === "saving";
	const isSubmitDisabled = isSaving || name.trim() === "";

	// --- HANDLERS ---
	function handleNameChange(newName: string): void {
		setName(newName);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();
		submit().catch(handleSubmitError);
	}

	function handleSubmitError(): void {
		setStatus("error");
	}

	// NOTE: Discards the typed name, so the modal opens with the initial name next time
	function handleClose(): void {
		setName(initialName);
		setStatus("idle");
		onClose();
	}

	// --- UTILS ---
	async function submit(): Promise<void> {
		setStatus("saving");
		await onSubmit(name.trim());
		setStatus("idle");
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
					{title}
				</Title>
				<TextInput
					label={content.nameModal.name.value}
					value={name}
					onValueChange={handleNameChange}
				/>
				{status === "error" && <Paragraph className="text-xs text-red-600">{errorMessage}</Paragraph>}
				<Box className="flex justify-end gap-2">
					<Button
						type="button"
						variant="GHOST"
						onClick={handleClose}
					>
						{content.nameModal.cancel}
					</Button>
					<Button
						disabled={isSubmitDisabled}
						type="submit"
						variant="PRIMARY"
					>
						{isSaving ? content.nameModal.saving : submitLabel}
					</Button>
				</Box>
			</form>
		</Modal>
	);
}

export default TemplateNameModal;
