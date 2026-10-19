import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { AlertDialog, Button, Icon, Tooltip } from "~/components/primitive";
import dataClient from "~/features/data-client";
import { editorCommands } from "~/features/editor-3d";

import { setCurrentProject, useCurrentProjectStore } from "../stores/current-project-store";
import { useSessionStore } from "../stores/session-store";

type SyncProjectButtonProps = {
	// Event handlers
	// NOTE: Receives an empty message when the sync succeeds, so a previous error is cleared
	onErrorMessageChange: (message: string) => void;
};

// Replaces the scene and its local draft with the scene saved in Supabase, e.g. to continue in this
// browser a project saved from another one. It asks first, because the unsaved changes are lost.
// Only a signed-in user's saved project can be synced, so it's hidden for the rest. It pings while the opened draft differs from the cloud version.
function SyncProjectButton({ onErrorMessageChange }: SyncProjectButtonProps): React.ReactElement | null {
	// --- HOOKS ---
	const content = useIntlayer("sync-project-button");
	const user = useSessionStore((state) => state.user);
	const project = useCurrentProjectStore((state) => state.project);
	const isOutOfSync = useCurrentProjectStore((state) => state.isOutOfSync);

	// --- STATES & REFS ---
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isSyncing, setIsSyncing] = useState(false);

	// --- HANDLERS ---
	function handleSyncClick(): void {
		setIsDialogOpen(true);
	}

	function handleSyncConfirm(): void {
		setIsSyncing(true);
		syncProject().then(handleSyncSuccess, handleSyncError).finally(handleSyncFinish);
	}

	function handleSyncSuccess(): void {
		onErrorMessageChange("");
	}

	function handleSyncError(): void {
		onErrorMessageChange(content.error.value);
	}

	function handleSyncFinish(): void {
		setIsSyncing(false);
	}

	// --- UTILS ---
	// NOTE: The draft is saved right away instead of waiting for the autosave, so a reload right after
	//       the sync doesn't restore the old draft
	async function syncProject(): Promise<void> {
		if (project === null) return;

		const scene = await dataClient.cloudProjects.findScene(project.id);

		await dataClient.sceneDrafts.save(project.id, scene);
		editorCommands.restoreScene(scene);
		setCurrentProject({ id: project.id, name: project.name, document: scene });
	}

	if (user === null || project === null) return null;

	return (
		<>
			<Tooltip content={content.title.value}>
				<Button
					aria-label={content.title.value}
					className="relative"
					disabled={isSyncing}
					size="SM"
					variant="GHOST"
					onClick={handleSyncClick}
				>
					<Icon name="CLOUD_DOWNLOAD" />
					{isOutOfSync && (
						<span className="absolute top-0.5 right-0.5 flex size-2">
							<span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500 opacity-75" />
							<span className="relative inline-flex size-2 rounded-full bg-amber-500" />
						</span>
					)}
				</Button>
			</Tooltip>
			<AlertDialog
				cancelLabel={content.dialog.cancel.value}
				confirmButtonClassName="bg-red-600 hover:bg-red-700"
				confirmLabel={content.dialog.confirm.value}
				description={content.dialog.description.value}
				open={isDialogOpen}
				title={content.dialog.title.value}
				onConfirm={handleSyncConfirm}
				onOpenChange={setIsDialogOpen}
			/>
		</>
	);
}

export default SyncProjectButton;
