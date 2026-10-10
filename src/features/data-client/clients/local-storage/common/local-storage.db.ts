import { BrowserStorageManager } from "@diegofrayo-pkg/browser-storage";

import type { RawProject, RawScene } from "./local-storage.types";

// NOTE: Never change these keys once released, or the data already saved in the users' browsers is lost
export const sceneDraftStorage = BrowserStorageManager.createItem<RawScene | null>({
	key: "melamina-3d:db:scene-draft",
	value: null,
});

export const projectsStorage = BrowserStorageManager.createItem<RawProject[]>({
	key: "melamina-3d:db:projects",
	value: [],
});
