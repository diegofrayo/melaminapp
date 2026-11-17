import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { AlertDialog, Dropdown, Icon } from "~/components/primitive";
import { DropdownItemVariants } from "~/components/primitive/dropdown";
import dataClient, { type Template } from "~/features/data-client";

import TemplateNameModal from "./template-name-modal";

type TemplateActionsProps = {
	// Required props
	template: Template;

	// Event handlers
	onArchive: (templateId: Template["id"]) => void;
	onArchiveError: () => void;
	onRename: (template: Template) => void;
};

// Menu with the actions of a template of the list: rename it (in a modal) and archive it (after a
// confirmation)
function TemplateActions({
	template,
	onArchive,
	onArchiveError,
	onRename,
}: TemplateActionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("templates-page");

	// --- STATES & REFS ---
	const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
	const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);

	// --- HANDLERS ---
	function handleRenameClick(): void {
		setIsRenameModalOpen(true);
	}

	function handleRenameModalClose(): void {
		setIsRenameModalOpen(false);
	}

	async function handleRenameSubmit(name: string): Promise<void> {
		if (name !== template.name) {
			onRename(await dataClient.templates.update(template.id, { name }));
		}

		setIsRenameModalOpen(false);
	}

	function handleArchiveClick(): void {
		setIsArchiveDialogOpen(true);
	}

	function handleArchiveConfirm(): void {
		dataClient.templates
			.archive(template.id)
			.then(() => onArchive(template.id))
			.catch(onArchiveError);
	}

	return (
		<>
			<Dropdown>
				<Dropdown.Trigger
					aria-label={`${content.actions.label.value}: ${template.name}`}
					className="size-9"
					title={content.actions.label.value}
				>
					<Icon name="MORE" />
				</Dropdown.Trigger>
				<Dropdown.Popup>
					<Dropdown.Item onClick={handleRenameClick}>
						<Icon name="PENCIL" />
						{content.actions.rename}
					</Dropdown.Item>
					<Dropdown.Item
						variant={DropdownItemVariants.DANGER}
						onClick={handleArchiveClick}
					>
						<Icon name="ARCHIVE" />
						{content.actions.archive}
					</Dropdown.Item>
				</Dropdown.Popup>
			</Dropdown>

			<TemplateNameModal
				errorMessage={content.nameModal.renameError.value}
				initialName={template.name}
				submitLabel={content.nameModal.save.value}
				title={content.nameModal.renameTitle.value}
				visible={isRenameModalOpen}
				onClose={handleRenameModalClose}
				onSubmit={handleRenameSubmit}
			/>
			<AlertDialog
				cancelLabel={content.archiveDialog.cancel.value}
				confirmButtonClassName="bg-red-600 hover:bg-red-700"
				confirmLabel={content.archiveDialog.confirm.value}
				description={content.archiveDialog.description.value}
				open={isArchiveDialogOpen}
				title={`${content.archiveDialog.title.value} "${template.name}"?`}
				onConfirm={handleArchiveConfirm}
				onOpenChange={setIsArchiveDialogOpen}
			/>
		</>
	);
}

export default TemplateActions;
