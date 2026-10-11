import { BrowserStorageManager } from "@diegofrayo-pkg/browser-storage";

import type { SceneDraftOwner } from "../../../common/types";
import type { RawSceneDraft } from "./local-storage.types";

type SceneDraftStorage = ReturnType<typeof BrowserStorageManager.createItem<RawSceneDraft | null>>;

// NOTE: Never change these keys once released, or the drafts already saved in the users' browsers are lost
export function getSceneDraftStorage(owner: SceneDraftOwner): SceneDraftStorage {
	return BrowserStorageManager.createItem<RawSceneDraft | null>({
		key: owner === null ? "melamina-3d:draft" : `melamina-3d:draft:${owner}`,
		value: null,
	});
}
