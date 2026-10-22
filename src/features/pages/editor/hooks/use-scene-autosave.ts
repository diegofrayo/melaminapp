import { useEffect } from "react";

import dataClient, { type SceneDraft } from "~/features/data-client";
import { editorCommands, editorQueries, parseSceneDocument } from "~/features/editor-3d";

import type { EditorPageProject } from "../editor.types";
import {
	clearCurrentProject,
	markCurrentProjectAsOutOfSync,
	serializeSceneDocument,
	setCurrentProject,
} from "../stores/current-project-store";

const AUTOSAVE_DELAY_MS = 500;
// Scene id of the single draft that anonymous users share, whatever the URL is
const ANONYMOUS_SCENE_ID = "anonymous";

type UseSceneAutosaveParams = {
	isSignedIn: boolean;
	// Id of the editor URL
	projectId: string;
	// The project saved in Supabase, `null` when it's new or the user is anonymous
	savedProject: EditorPageProject | null;
};

// Opens the scene of the editor URL, and saves it as a draft in the browser after every change, so a
// reload doesn't lose the work. The draft wins over the saved project, because it has its unsaved changes.
// Signed-in users have a draft per project; anonymous users have a single one, whatever the URL is.
// The scene id identifies the draft (not the URL), so copies pasted in the same draft keep their categories.
// It connects the editor with the data client, so neither knows about the other.
export function useSceneAutosave({ isSignedIn, projectId, savedProject }: UseSceneAutosaveParams): void {
	useEffect(
		function restoreAndAutosaveScene() {
			const draftProjectId = isSignedIn ? projectId : null;
			let isUnmounted = false;
			let saveTimeoutId: ReturnType<typeof setTimeout> | undefined;
			let unsubscribeFromScene = (): void => undefined;

			function scheduleDraftSave(): void {
				clearTimeout(saveTimeoutId);
				saveTimeoutId = setTimeout(() => {
					// NOTE: A failed autosave (e.g. storage full) must not break the editor
					saveDraft(draftProjectId).catch(() => undefined);
				}, AUTOSAVE_DELAY_MS);
			}

			async function start(): Promise<void> {
				const draft = await findDraft({ draftProjectId, isNewProject: savedProject === null });
				const savedDocument =
					savedProject === null
						? null
						: parseSceneDocument({
								categories: savedProject.categories,
								groups: savedProject.groups,
								objects: savedProject.objects,
							});

				if (isUnmounted) return;

				if (savedProject !== null && savedDocument !== null) {
					setCurrentProject({ id: savedProject.id, name: savedProject.name, document: savedDocument });

					if (
						draft !== null &&
						serializeSceneDocument(draft) !== serializeSceneDocument(savedDocument)
					) {
						markCurrentProjectAsOutOfSync();
					}
				} else {
					clearCurrentProject();
				}

				// NOTE: The editor store outlives the page, so the scene is always replaced (also with an
				//       empty one), otherwise the scene of the previous project would stay
				editorCommands.setSceneId(draftProjectId ?? ANONYMOUS_SCENE_ID);
				editorCommands.restoreScene(
					draft ?? savedDocument ?? { categories: [], groups: [], objects: [] },
				);

				unsubscribeFromScene = editorQueries.subscribeToScene(scheduleDraftSave);
			}

			start().catch(() => undefined);

			return (): void => {
				isUnmounted = true;
				clearTimeout(saveTimeoutId);
				unsubscribeFromScene();
			};
		},
		[isSignedIn, projectId, savedProject],
	);
}

// --- UTILS ---

type FindDraftParams = {
	draftProjectId: string | null;
	isNewProject: boolean;
};

// NOTE: An anonymous user who signs in comes back to the same URL, so their draft moves to that
//       project, and they can save it
async function findDraft({ draftProjectId, isNewProject }: FindDraftParams): Promise<SceneDraft | null> {
	const draft = await dataClient.sceneDrafts.findByProjectId(draftProjectId);

	if (draft !== null || draftProjectId === null || !isNewProject) return draft;

	const anonymousDraft = await dataClient.sceneDrafts.findByProjectId(null);

	if (anonymousDraft === null) return null;

	await dataClient.sceneDrafts.save(draftProjectId, anonymousDraft);
	await dataClient.sceneDrafts.delete(null);

	return anonymousDraft;
}

async function saveDraft(draftProjectId: string | null): Promise<void> {
	const { categories, groups, objects } = editorQueries.getSceneDocument();

	await dataClient.sceneDrafts.save(draftProjectId, { categories, groups, objects });
}
