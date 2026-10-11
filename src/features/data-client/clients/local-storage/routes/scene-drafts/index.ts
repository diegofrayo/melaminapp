import type { ISceneDraftsRepository, SaveSceneDraftParams, SceneDraft } from "../../../../common/types";
import deleteSceneDraft from "./endpoints/delete";
import findByProjectId from "./endpoints/find-by-project-id";
import saveSceneDraft from "./endpoints/save";

class SceneDraftsRepository implements ISceneDraftsRepository {
	findByProjectId(projectId: string | null): Promise<SceneDraft | null> {
		return findByProjectId(projectId);
	}

	save(projectId: string | null, params: SaveSceneDraftParams): Promise<SceneDraft> {
		return saveSceneDraft(projectId, params);
	}

	delete(projectId: string | null): Promise<void> {
		return deleteSceneDraft(projectId);
	}
}

export default SceneDraftsRepository;
