import type { ISceneDraftsRepository, SaveSceneDraftParams, SceneDraft } from "../../../../common/types";
import deleteSceneDraft from "./endpoints/delete";
import findByProjectId from "./endpoints/find-by-project-id";
import saveSceneDraft from "./endpoints/save";
import subscribe from "./endpoints/subscribe";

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

	subscribe(projectId: string, onChange: (draft: SceneDraft | null) => void): () => void {
		return subscribe(projectId, onChange);
	}
}

export default SceneDraftsRepository;
