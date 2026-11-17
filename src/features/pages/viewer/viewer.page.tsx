"use client";

import { useEffect, useState } from "react";

import dataClient, { type SceneDraft } from "~/features/data-client";
import { editorCommands, parseSceneDocument, ViewerCanvas } from "~/features/editor-3d";

import LocalVersionBadge from "./components/local-version-badge";
import type { ViewerPageProject } from "./viewer.types";

type ViewerPageProps = {
	project: ViewerPageProject;
	projectId: string;
};

// Where the scene shown comes from: the draft of this browser, or the last cloud save
type SceneSource = "cloud" | "local";

// Public read-only view of a project's scene, meant for phones. It shows the local draft of the project
// when this browser has one (the owner's unsaved changes), and the last cloud save otherwise, and it
// follows the changes of that draft live.
// NOTE: Unlike the editor page, it never writes the draft nor subscribes any autosave, so it can't change
//       the draft or the cloud project
function ViewerPage({ project, projectId }: ViewerPageProps): React.ReactElement {
	// --- STATES & REFS ---
	const [sceneSource, setSceneSource] = useState<SceneSource | null>(null);

	// --- EFFECTS ---
	// NOTE: Nothing is restored until the draft is read, so the cloud scene never flashes before the draft
	useEffect(
		function restoreScene() {
			let isUnmounted = false;

			async function restore(): Promise<void> {
				const draft = await findDraft(projectId);

				if (isUnmounted) return;

				editorCommands.restoreScene(draft ?? parseSceneDocument(project));
				setSceneSource(draft === null ? "cloud" : "local");
			}

			restore().catch(() => undefined);

			return (): void => {
				isUnmounted = true;
			};
		},
		[project, projectId],
	);

	// NOTE: The editor saves the draft about 500 ms after every change, so an editor open in another tab of
	//       this browser updates the viewer live. The camera, the selection (while the object exists) and the
	//       open doors and drawers are kept. If the draft is deleted, the cloud scene comes back
	useEffect(
		function followDraft() {
			return dataClient.sceneDrafts.subscribe(projectId, (draft) => {
				editorCommands.refreshScene(draft ?? parseSceneDocument(project));
				setSceneSource(draft === null ? "cloud" : "local");
			});
		},
		[project, projectId],
	);

	return (
		<main className="relative h-dvh overflow-hidden">
			<ViewerCanvas />
			{sceneSource === "local" && <LocalVersionBadge />}
		</main>
	);
}

export default ViewerPage;

// --- UTILS ---

// NOTE: Only the draft of this project: the anonymous draft (`null` id) belongs to no saved project. A
//       draft that can't be read counts as none, so the cloud scene is shown
async function findDraft(projectId: string): Promise<SceneDraft | null> {
	try {
		return await dataClient.sceneDrafts.findByProjectId(projectId);
	} catch {
		return null;
	}
}
