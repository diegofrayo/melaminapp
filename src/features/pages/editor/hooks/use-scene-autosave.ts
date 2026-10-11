import { useEffect } from "react";

import dataClient from "~/features/data-client";
import { editorCommands, editorQueries, parseSceneDocument } from "~/features/editor-3d";

import type { EditorPageProject } from "../editor.types";
import { clearCurrentProject, setCurrentProject } from "../stores/current-project-store";

const AUTOSAVE_DELAY_MS = 500;

type UseSceneAutosaveParams = {
	// Id of the editor URL
	projectId: string;
	// The project saved in Supabase, `null` when it's new or the user is anonymous
	savedProject: EditorPageProject | null;
};

// Opens the scene of the editor URL, and saves it as a draft in the browser after every change, so a
// reload doesn't lose the work. The draft wins over the saved project, because it has its unsaved changes.
// It connects the editor with the data client, so neither knows about the other.
export function useSceneAutosave({ projectId, savedProject }: UseSceneAutosaveParams): void {
	useEffect(
		function restoreAndAutosaveScene() {
			let isUnmounted = false;
			let saveTimeoutId: ReturnType<typeof setTimeout> | undefined;
			let unsubscribeFromScene = (): void => undefined;

			function scheduleDraftSave(): void {
				clearTimeout(saveTimeoutId);
				saveTimeoutId = setTimeout(() => {
					// NOTE: A failed autosave (e.g. storage full) must not break the editor
					saveDraft(projectId).catch(() => undefined);
				}, AUTOSAVE_DELAY_MS);
			}

			async function start(): Promise<void> {
				const draft = await dataClient.scenes.findDraft();
				const savedDocument =
					savedProject === null
						? null
						: parseSceneDocument({ groups: savedProject.groups, objects: savedProject.objects });

				if (isUnmounted) return;

				if (savedProject !== null && savedDocument !== null) {
					setCurrentProject({ id: savedProject.id, name: savedProject.name, document: savedDocument });
				} else {
					clearCurrentProject();
				}

				// NOTE: The editor store outlives the page, so the scene is always replaced (also with an
				//       empty one), otherwise the scene of the previous project would stay
				if (draft?.projectId === projectId) {
					editorCommands.restoreScene(draft);
				} else {
					editorCommands.restoreScene(savedDocument ?? { groups: [], objects: [] });
				}

				unsubscribeFromScene = editorQueries.subscribeToScene(scheduleDraftSave);
			}

			start().catch(() => undefined);

			return (): void => {
				isUnmounted = true;
				clearTimeout(saveTimeoutId);
				unsubscribeFromScene();
			};
		},
		[projectId, savedProject],
	);
}

// --- UTILS ---

async function saveDraft(projectId: string): Promise<void> {
	const { groups, objects } = editorQueries.getSceneDocument();

	await dataClient.scenes.saveDraft({ groups, objects, projectId });
}
