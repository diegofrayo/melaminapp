import type {
	ISceneDraftsRepository,
	SaveSceneDraftParams,
	SceneDraft,
	SceneDraftOwner,
} from "../../../../common/types";
import deleteSceneDraft from "./endpoints/delete";
import findByOwner from "./endpoints/find-by-owner";
import saveSceneDraft from "./endpoints/save";

class SceneDraftsRepository implements ISceneDraftsRepository {
	findByOwner(owner: SceneDraftOwner): Promise<SceneDraft | null> {
		return findByOwner(owner);
	}

	save(owner: SceneDraftOwner, params: SaveSceneDraftParams): Promise<SceneDraft> {
		return saveSceneDraft(owner, params);
	}

	delete(owner: SceneDraftOwner): Promise<void> {
		return deleteSceneDraft(owner);
	}
}

export default SceneDraftsRepository;
