import { useEffect, useRef, useState } from "react";

import dataClient, { type SceneDraft } from "~/features/data-client";
import {
	DEFAULT_BOARD_SETTINGS,
	editorCommands,
	editorQueries,
	parseSceneDocument,
	serializeSceneFile,
	type SceneDocument,
} from "~/features/editor-3d";

import type { EditorPageProject } from "../editor.types";
import {
	clearCurrentProject,
	serializeSceneDocument,
	setCurrentProject,
} from "../stores/current-project-store";

const AUTOSAVE_DELAY_MS = 500;
// Scene id of the single draft that anonymous users share, whatever the URL is
const ANONYMOUS_SCENE_ID = "anonymous";
const EMPTY_SCENE: SceneDocument = {
	categories: [],
	groups: [],
	objects: [],
	notes: "",
	boardSettings: DEFAULT_BOARD_SETTINGS,
};

// The draft of a saved project differs from its cloud version, so the user has to keep one of them
export type SceneConflict = {
	projectId: string;
	cloudDocument: SceneDocument;
	localDocument: SceneDocument;
};

export type SceneVersion = "cloud" | "local";

type UseSceneAutosaveParams = {
	isSignedIn: boolean;
	// Id of the editor URL
	projectId: string;
	// The project saved in Supabase, `null` when it's new or the user is anonymous
	savedProject: EditorPageProject | null;
};

type UseSceneAutosaveReturn = {
	// `null` when there's no conflict, or once it's resolved
	sceneConflict: SceneConflict | null;
	keepSceneVersion: (version: SceneVersion) => Promise<void>;
};

// Opens the scene of the editor URL, and saves it as a draft in the browser after every change, so a
// reload doesn't lose the work. When the draft of a saved project differs from its cloud version, the
// project isn't opened until the user keeps one of them (`sceneConflict` + `keepSceneVersion`).
// Signed-in users have a draft per project; anonymous users have a single one, whatever the URL is.
// The scene id identifies the draft (not the URL), so copies pasted in the same draft keep their categories.
// It connects the editor with the data client, so neither knows about the other.
export function useSceneAutosave({
	isSignedIn,
	projectId,
	savedProject,
}: UseSceneAutosaveParams): UseSceneAutosaveReturn {
	const [sceneConflict, setSceneConflict] = useState<SceneConflict | null>(null);
	// NOTE: Finishes opening the project with the version the user keeps, while there's a conflict
	const restoreVersionRef = useRef<((document: SceneDocument) => void) | null>(null);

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

			// NOTE: The editor store outlives the page, so the scene is always replaced (also with an
			//       empty one), otherwise the scene of the previous project would stay
			function restore(document: SceneDocument): void {
				editorCommands.setSceneId(draftProjectId ?? ANONYMOUS_SCENE_ID);
				editorCommands.restoreScene(document);
				unsubscribeFromScene = editorQueries.subscribeToScene(scheduleDraftSave);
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
								notes: savedProject.notes,
								boardSettings: savedProject.boardSettings,
							});

				if (isUnmounted) return;

				if (savedProject === null || savedDocument === null) {
					clearCurrentProject();
					restore(draft ?? EMPTY_SCENE);
					return;
				}

				const localDocument = draft === null ? null : toSceneDocument(draft);

				// NOTE: Nothing is shown or autosaved until the user keeps one of the versions, so the
				//       discarded one is never edited nor saved over the other
				if (
					localDocument !== null &&
					serializeSceneDocument(localDocument) !== serializeSceneDocument(savedDocument)
				) {
					clearCurrentProject();
					editorCommands.restoreScene(EMPTY_SCENE);
					restoreVersionRef.current = (document): void => {
						if (isUnmounted) return;

						setCurrentProject({ id: savedProject.id, name: savedProject.name, document });
						restore(document);
						restoreVersionRef.current = null;
						setSceneConflict(null);
					};
					setSceneConflict({ projectId: savedProject.id, cloudDocument: savedDocument, localDocument });
					return;
				}

				setCurrentProject({ id: savedProject.id, name: savedProject.name, document: savedDocument });
				restore(localDocument ?? savedDocument);
			}

			start().catch(() => undefined);

			return (): void => {
				isUnmounted = true;
				clearTimeout(saveTimeoutId);
				unsubscribeFromScene();
				restoreVersionRef.current = null;
				setSceneConflict(null);
			};
		},
		[isSignedIn, projectId, savedProject],
	);

	// NOTE: Keeping a version makes both copies equal: the cloud one is saved as the draft, and the local
	//       one is uploaded to the cloud. It throws when that save fails, so the user can try again.
	async function keepSceneVersion(version: SceneVersion): Promise<void> {
		if (sceneConflict === null) return;

		const { projectId: conflictProjectId, cloudDocument, localDocument } = sceneConflict;

		if (version === "cloud") {
			await dataClient.sceneDrafts.save(conflictProjectId, cloudDocument);
		} else {
			await dataClient.cloudProjects.saveScene(conflictProjectId, {
				sceneFileContent: serializeSceneFile(localDocument),
			});
		}

		restoreVersionRef.current?.(version === "cloud" ? cloudDocument : localDocument);
	}

	return { sceneConflict, keepSceneVersion };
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

function toSceneDocument({
	categories,
	groups,
	objects,
	notes,
	boardSettings,
}: SceneDraft): SceneDocument {
	return { categories, groups, objects, notes, boardSettings };
}

async function saveDraft(draftProjectId: string | null): Promise<void> {
	const { categories, groups, objects, notes, boardSettings } = editorQueries.getSceneDocument();

	await dataClient.sceneDrafts.save(draftProjectId, {
		categories,
		groups,
		objects,
		notes,
		boardSettings,
	});
}
