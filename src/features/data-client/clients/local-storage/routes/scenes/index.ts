import type { IScenesRepository, SaveSceneDraftParams, Scene } from "../../../../common/types";
import findDraft from "./endpoints/find-draft";
import saveDraft from "./endpoints/save-draft";

class ScenesRepository implements IScenesRepository {
	findDraft(): Promise<Scene | null> {
		return findDraft();
	}

	saveDraft(params: SaveSceneDraftParams): Promise<Scene> {
		return saveDraft(params);
	}
}

export default ScenesRepository;
