import { useEffect } from "react";

import dataClient from "~/features/data-client";
import { editorCommands, editorQueries } from "~/features/editor-3d";

const AUTOSAVE_DELAY_MS = 500;

// Restores the last edited scene when the editor opens, and saves it after every change.
// It connects the editor with the data client, so neither of them knows about the other.
export function useSceneAutosave(): void {
	useEffect(function restoreAndAutosaveScene() {
		let isUnmounted = false;
		let saveTimeoutId: ReturnType<typeof setTimeout> | undefined;
		let unsubscribe = (): void => undefined;

		async function start(): Promise<void> {
			const draft = await dataClient.scenes.findDraft();

			if (isUnmounted) return;
			if (draft !== null && draft.objects.length > 0) editorCommands.restoreScene(draft.objects);

			unsubscribe = editorQueries.subscribeToSceneObjects((objects) => {
				clearTimeout(saveTimeoutId);
				saveTimeoutId = setTimeout(() => {
					// NOTE: A failed autosave (e.g. storage full) must not break the editor
					dataClient.scenes.saveDraft({ objects }).catch(() => undefined);
				}, AUTOSAVE_DELAY_MS);
			});
		}

		start().catch(() => undefined);

		return (): void => {
			isUnmounted = true;
			clearTimeout(saveTimeoutId);
			unsubscribe();
		};
	}, []);
}
