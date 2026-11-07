import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { AlertDialog, Dropdown, Icon } from "~/components/primitive";
import { DropdownItemVariants } from "~/components/primitive/dropdown";
import dataClient, { type CloudProject } from "~/features/data-client";

import RenameProjectModal from "./rename-project-modal";

type ProjectActionsProps = {
	// Required props
	project: CloudProject;

	// Event handlers
	onArchive: (projectId: CloudProject["id"]) => void;
	onArchiveError: () => void;
	onDuplicate: (copy: CloudProject) => void;
	onDuplicateError: () => void;
	onRename: (project: CloudProject) => void;
};

// Menu with the actions of a project of the list: view its scene (in a new tab), rename it (in a modal),
// duplicate it and archive it (after a confirmation)
function ProjectActions({
	project,
	onArchive,
	onArchiveError,
	onDuplicate,
	onDuplicateError,
	onRename,
}: ProjectActionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("home-page");

	// --- STATES & REFS ---
	const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
	const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false);
	// NOTE: Disables the item while the copy is being made, so clicking it again doesn't make two copies
	const [isDuplicating, setIsDuplicating] = useState(false);

	// --- HANDLERS ---
	function handleViewClick(): void {
		window.open(`/viewer/${project.id}`, "_blank", "noopener");
	}

	function handleRenameClick(): void {
		setIsRenameModalOpen(true);
	}

	function handleRenameModalClose(): void {
		setIsRenameModalOpen(false);
	}

	function handleDuplicateClick(): void {
		setIsDuplicating(true);
		dataClient.cloudProjects
			.duplicate(project.id)
			.then(onDuplicate)
			.catch(onDuplicateError)
			.finally(() => {
				setIsDuplicating(false);
			});
	}

	function handleArchiveClick(): void {
		setIsArchiveDialogOpen(true);
	}

	function handleArchiveConfirm(): void {
		archiveProject().catch(onArchiveError);
	}

	// --- UTILS ---
	async function archiveProject(): Promise<void> {
		await dataClient.cloudProjects.archive(project.id);
		// NOTE: An archived project can't be opened again, so its draft would never be used
		await dataClient.sceneDrafts.delete(project.id);
		onArchive(project.id);
	}

	return (
		<>
			<Dropdown>
				<Dropdown.Trigger
					aria-label={`${content.actions.label.value}: ${project.name}`}
					className="size-9"
					title={content.actions.label.value}
				>
					<Icon name="MORE" />
				</Dropdown.Trigger>
				<Dropdown.Popup>
					<Dropdown.Item onClick={handleViewClick}>
						<Icon name="EYE" />
						{content.actions.view}
					</Dropdown.Item>
					<Dropdown.Item onClick={handleRenameClick}>
						<Icon name="PENCIL" />
						{content.actions.rename}
					</Dropdown.Item>
					<Dropdown.Item
						disabled={isDuplicating}
						onClick={handleDuplicateClick}
					>
						<Icon name="COPY" />
						{content.actions.duplicate}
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

			<RenameProjectModal
				project={project}
				visible={isRenameModalOpen}
				onClose={handleRenameModalClose}
				onRename={onRename}
			/>
			<AlertDialog
				cancelLabel={content.archiveDialog.cancel.value}
				confirmButtonClassName="bg-red-600 hover:bg-red-700"
				confirmLabel={content.archiveDialog.confirm.value}
				description={content.archiveDialog.description.value}
				open={isArchiveDialogOpen}
				title={`${content.archiveDialog.title.value} "${project.name}"?`}
				onConfirm={handleArchiveConfirm}
				onOpenChange={setIsArchiveDialogOpen}
			/>
		</>
	);
}

export default ProjectActions;
