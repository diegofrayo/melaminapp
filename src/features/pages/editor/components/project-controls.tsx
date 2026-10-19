import { useEffect, useMemo, useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, InlineText, RenameInput, TextInput, Tooltip } from "~/components/primitive";
import dataClient from "~/features/data-client";
import {
	editorQueries,
	useSceneCategories,
	useSceneGroups,
	useSceneObjects,
} from "~/features/editor-3d";

import { useCloudAutosave } from "../hooks/use-cloud-autosave";
import {
	renameCurrentProject,
	serializeSceneDocument,
	setCurrentProject,
	useCurrentProjectStore,
} from "../stores/current-project-store";
import { useSessionStore } from "../stores/session-store";

type ProjectControlsProps = {
	// Required props
	// NOTE: Id of the editor URL, the project is created with it on its first save
	projectId: string;

	// Event handlers
	// NOTE: Receives an empty message when a save or rename succeeds, so a previous error is cleared
	onErrorMessageChange: (message: string) => void;
};

// Name of the open project, its save status and the Save button (also Ctrl/⌘ + S).
// Only signed-in users can save, so the save status and the Save button are hidden for the rest. The first save asks for a name and creates the project in Supabase;
// the next ones update its scene, also every 5 minutes when there are unsaved changes. Double-clicking the name renames the project (or sets the name for
// its first save).
function ProjectControls({ projectId, onErrorMessageChange }: ProjectControlsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("project-controls");
	const user = useSessionStore((state) => state.user);
	const project = useCurrentProjectStore((state) => state.project);
	const savedSnapshot = useCurrentProjectStore((state) => state.savedSnapshot);
	const isOutOfSync = useCurrentProjectStore((state) => state.isOutOfSync);
	const objects = useSceneObjects();
	const currentSnapshot = useSceneSnapshot();

	// --- STATES & REFS ---
	const [isNamePopoverOpen, setIsNamePopoverOpen] = useState(false);
	const [isRenaming, setIsRenaming] = useState(false);
	const [newProjectName, setNewProjectName] = useState<string>(content.defaultProjectName.value);
	const saveButtonRef = useRef<HTMLButtonElement>(null);

	// --- COMPUTED STATES ---
	const hasUnsavedChanges = project === null ? objects.length > 0 : currentSnapshot !== savedSnapshot;
	const canSave = user !== null;
	const statusLabel =
		content.status[getStatusKey({ hasUnsavedChanges, isOutOfSync, isSaved: project !== null })].value;
	const projectName = project?.name ?? newProjectName;

	// --- HANDLERS ---
	function handleSaveClick(): void {
		save();
	}

	function handleNamePopoverOpenChange(isOpen: boolean): void {
		setIsNamePopoverOpen(isOpen);
	}

	function handleNewProjectNameChange(name: string): void {
		setNewProjectName(name);
	}

	function handleCreateSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();
		createProject(newProjectName.trim() || content.defaultProjectName.value).catch(handleSaveError);
	}

	function handleNameDoubleClick(): void {
		setIsRenaming(true);
	}

	function handleRename(name: string): void {
		if (project === null) {
			setNewProjectName(name);
			return;
		}

		renameProject(project.id, name).catch(handleSaveError);
	}

	function handleRenameFinish(): void {
		setIsRenaming(false);
	}

	function handleSaveError(): void {
		onErrorMessageChange(content.saveError.value);
	}

	// --- UTILS ---
	function save(): void {
		if (!canSave) return;

		if (project === null) {
			setIsNamePopoverOpen(true);
			return;
		}

		updateProject(project.id).catch(handleSaveError);
	}

	async function createProject(name: string): Promise<void> {
		const createdProject = await dataClient.cloudProjects.create({ id: projectId, name });

		await saveScene(createdProject.id, createdProject.name);
		setIsNamePopoverOpen(false);
	}

	// NOTE: Only the name is updated, so unsaved changes in the scene stay unsaved
	async function renameProject(savedProjectId: string, name: string): Promise<void> {
		await dataClient.cloudProjects.update(savedProjectId, { name });
		renameCurrentProject(name);
		onErrorMessageChange("");
	}

	async function updateProject(savedProjectId: string): Promise<void> {
		await saveScene(savedProjectId, projectName);
	}

	// NOTE: The document is read before the request, so the changes made while saving stay unsaved
	async function saveScene(savedProjectId: string, name: string): Promise<void> {
		const document = editorQueries.getSceneDocument();

		await dataClient.cloudProjects.saveScene(savedProjectId, {
			sceneFileContent: editorQueries.exportSceneFile(),
		});
		setCurrentProject({ id: savedProjectId, name, document });
		onErrorMessageChange("");
	}

	// --- EFFECTS ---
	// NOTE: Only saved projects are autosaved, because the first save asks for the name. An out of sync
	//       project isn't autosaved either, so an old draft never overwrites a newer cloud version by itself
	useCloudAutosave({
		canAutosave: canSave && project !== null && hasUnsavedChanges && !isOutOfSync,
		onAutosave: save,
	});

	useEffect(function registerSaveShortcut() {
		function handleKeyDown(event: KeyboardEvent): void {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
				event.preventDefault();
				saveButtonRef.current?.click();
			}
		}

		window.addEventListener("keydown", handleKeyDown);

		return (): void => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	return (
		<Box className="flex min-w-0 items-center gap-2">
			<Box className="flex max-w-64 min-w-0 flex-col">
				{isRenaming && (
					<RenameInput
						label={content.rename.value}
						name={projectName}
						onFinish={handleRenameFinish}
						onRename={handleRename}
					/>
				)}
				{!isRenaming && (
					<Tooltip content={content.doubleClickToRename.value}>
						<button
							className="cursor-text truncate rounded text-left text-sm leading-5 font-medium hover:bg-neutral-100"
							type="button"
							onDoubleClick={handleNameDoubleClick}
						>
							{projectName}
						</button>
					</Tooltip>
				)}
				{canSave && (
					<Tooltip content={statusLabel}>
						<InlineText className="flex min-w-0 items-center gap-1 text-xs leading-4 text-neutral-500">
							{hasUnsavedChanges && <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />}
							<span className="truncate">{statusLabel}</span>
						</InlineText>
					</Tooltip>
				)}
			</Box>
			{canSave && (
				<Tooltip content={content.saveTitle.value}>
					<Button
						ref={saveButtonRef}
						className="shrink-0"
						disabled={!hasUnsavedChanges}
						size="SM"
						variant="PRIMARY"
						onClick={handleSaveClick}
					>
						<Icon name="SAVE" />
						{content.save}
					</Button>
				</Tooltip>
			)}

			<NewProjectPopover
				anchorRef={saveButtonRef}
				isOpen={isNamePopoverOpen}
				name={newProjectName}
				onNameChange={handleNewProjectNameChange}
				onOpenChange={handleNamePopoverOpenChange}
				onSubmit={handleCreateSubmit}
			/>
		</Box>
	);
}

export default ProjectControls;

// --- COMPONENTS ---

type NewProjectPopoverProps = {
	anchorRef: React.RefObject<HTMLButtonElement | null>;
	isOpen: boolean;
	name: string;
	onNameChange: (name: string) => void;
	onOpenChange: (isOpen: boolean) => void;
	onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

// Asks for the name of the project the first time it's saved
function NewProjectPopover({
	anchorRef,
	isOpen,
	name,
	onNameChange,
	onOpenChange,
	onSubmit,
}: NewProjectPopoverProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("project-controls");

	return (
		<Popover.Root
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<Popover.Portal>
				<Popover.Positioner
					align="end"
					anchor={anchorRef}
					sideOffset={8}
				>
					<Popover.Popup className="w-64 rounded-lg border border-neutral-200 bg-white p-3 shadow-lg outline-none">
						<form
							className="flex flex-col gap-3"
							onSubmit={onSubmit}
						>
							<Popover.Title className="text-sm font-semibold">{content.newProject.title}</Popover.Title>
							<TextInput
								label={content.newProject.name.value}
								value={name}
								onValueChange={onNameChange}
							/>
							<Button
								type="submit"
								variant="PRIMARY"
							>
								<Icon name="SAVE" />
								{content.newProject.save}
							</Button>
						</form>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

// --- UTILS ---

// The open scene, serialized like the saved snapshot to compare them
function useSceneSnapshot(): string {
	const categories = useSceneCategories();
	const groups = useSceneGroups();
	const objects = useSceneObjects();

	return useMemo(
		() => serializeSceneDocument({ categories, groups, objects }),
		[categories, groups, objects],
	);
}

type GetStatusKeyParams = {
	hasUnsavedChanges: boolean;
	isOutOfSync: boolean;
	isSaved: boolean;
};

function getStatusKey({
	hasUnsavedChanges,
	isOutOfSync,
	isSaved,
}: GetStatusKeyParams): "allSaved" | "notSaved" | "outOfSync" | "unsavedChanges" {
	if (!isSaved) return "notSaved";
	if (isOutOfSync) return "outOfSync";

	return hasUnsavedChanges ? "unsavedChanges" : "allSaved";
}
