import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, Modal, Paragraph, TextInput, Title } from "~/components/primitive";
import { editorCommands } from "~/features/editor-3d";

import { useCategoryNameValidation } from "../hooks/use-category-name-validation";

// "New category" button of the objects list header. It opens a modal to enter the name, which is
// validated (not empty, not used by another category) before creating the category.
function CreateCategoryButton(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const validateCategoryName = useCategoryNameValidation();

	// --- STATES & REFS ---
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [name, setName] = useState("");
	const [error, setError] = useState<string | null>(null);

	// --- HANDLERS ---
	function handleOpenClick(): void {
		setIsModalOpen(true);
	}

	function handleNameChange(newName: string): void {
		setName(newName);
		setError(null);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();

		const validationError = validateCategoryName({ name });

		if (validationError !== null) {
			setError(validationError);
			return;
		}

		editorCommands.createCategory(name);
		handleClose();
	}

	// NOTE: Discards the typed name and the error, so the modal opens empty next time
	function handleClose(): void {
		setIsModalOpen(false);
		setName("");
		setError(null);
	}

	return (
		<>
			<Button
				className="-my-1 shrink-0 text-xs"
				size="SM"
				variant="GHOST"
				onClick={handleOpenClick}
			>
				<Icon
					name="PLUS"
					size={14}
				/>
				{content.categories.newCategory}
			</Button>
			<Modal
				className="w-80 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none"
				visible={isModalOpen}
				onCloseHandler={handleClose}
			>
				<form
					className="flex flex-col gap-3"
					noValidate
					onSubmit={handleSubmit}
				>
					<Title
						as="h2"
						className="text-base"
					>
						{content.categories.createModal.title}
					</Title>
					<TextInput
						label={content.categories.createModal.name.value}
						value={name}
						onValueChange={handleNameChange}
					/>
					{error !== null && (
						<Paragraph
							className="text-xs text-red-600"
							role="alert"
						>
							{error}
						</Paragraph>
					)}
					<Box className="flex justify-end gap-2">
						<Button
							type="button"
							variant="GHOST"
							onClick={handleClose}
						>
							{content.categories.createModal.cancel}
						</Button>
						<Button
							type="submit"
							variant="PRIMARY"
						>
							{content.categories.createModal.create}
						</Button>
					</Box>
				</form>
			</Modal>
		</>
	);
}

export default CreateCategoryButton;
