import { BrowserStorageManager } from "@diegofrayo-pkg/browser-storage";

import type { RawSceneDraft } from "./local-storage.types";

type SceneDraftStorage = ReturnType<typeof BrowserStorageManager.createItem<RawSceneDraft | null>>;

export function getSceneDraftStorage(projectId: string | null): SceneDraftStorage {
	return BrowserStorageManager.createItem<RawSceneDraft | null>({
		key: getSceneDraftStorageKey(projectId),
		value: null,
	});
}

// NOTE: Never change these keys once released, or the drafts already saved in the users' browsers are lost
export function getSceneDraftStorageKey(projectId: string | null): string {
	return projectId === null ? "melaminapp:draft" : `melaminapp:draft:${projectId}`;
}
