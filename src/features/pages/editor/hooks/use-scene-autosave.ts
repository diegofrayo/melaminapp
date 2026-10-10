import { useEffect } from "react";

import dataClient from "~/features/data-client";
import { editorCommands, editorQueries } from "~/features/editor-3d";

import { setCurrentProject, useCurrentProjectStore } from "../stores/current-project-store";

const AUTOSAVE_DELAY_MS = 500;

// Restores the last edited scene (and the project it belongs to) when the editor opens, and saves
// it after every change. It connects the editor with the data client, so neither knows about the other.
export function useSceneAutosave(): void {
	useEffect(function restoreAndAutosaveScene() {
		let isUnmounted = false;
		let saveTimeoutId: ReturnType<typeof setTimeout> | undefined;
		let unsubscribeFromScene = (): void => undefined;
		let unsubscribeFromProject = (): void => undefined;

		function scheduleDraftSave(): void {
			clearTimeout(saveTimeoutId);
			saveTimeoutId = setTimeout(() => {
				// NOTE: A failed autosave (e.g. storage full) must not break the editor
				saveDraft().catch(() => undefined);
			}, AUTOSAVE_DELAY_MS);
		}

		async function start(): Promise<void> {
			const draft = await dataClient.scenes.findDraft();

			if (isUnmounted) return;
			if (draft !== null && draft.objects.length > 0) editorCommands.restoreScene(draft);
			if (draft?.projectId) await restoreCurrentProject(draft.projectId);
			if (isUnmounted) return;

			unsubscribeFromScene = editorQueries.subscribeToScene(scheduleDraftSave);
			unsubscribeFromProject = useCurrentProjectStore.subscribe((state, previousState) => {
				if (state.project?.id !== previousState.project?.id) scheduleDraftSave();
			});
		}

		start().catch(() => undefined);

		return (): void => {
			isUnmounted = true;
			clearTimeout(saveTimeoutId);
			unsubscribeFromScene();
			unsubscribeFromProject();
		};
	}, []);
}

// --- UTILS ---

async function saveDraft(): Promise<void> {
	const { groups, objects } = editorQueries.getSceneDocument();

	await dataClient.scenes.saveDraft({
		groups,
		objects,
		projectId: useCurrentProjectStore.getState().project?.id ?? null,
	});
}

// NOTE: The draft may reference a project deleted since then. In that case the scene is kept, unlinked.
async function restoreCurrentProject(projectId: string): Promise<void> {
	try {
		setCurrentProject(await dataClient.projects.findById(projectId));
	} catch {
		// The project doesn't exist anymore
	}
}
