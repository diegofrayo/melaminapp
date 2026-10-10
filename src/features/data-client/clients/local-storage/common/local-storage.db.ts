import { BrowserStorageManager } from "@diegofrayo-pkg/browser-storage";

import type { RawScene } from "./local-storage.types";

// NOTE: Never change these keys once released, or the data already saved in the users' browsers is lost
export const sceneDraftStorage = BrowserStorageManager.createItem<RawScene | null>({
	key: "melamina-3d:db:scene-draft",
	value: null,
});
