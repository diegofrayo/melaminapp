import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorage } from "../../../common/local-storage.db";

const deleteSceneDraft: ISceneDraftsRepository["delete"] = async function deleteSceneDraft(projectId) {
	await Promise.resolve(getSceneDraftStorage(projectId).remove());
};

export default deleteSceneDraft;
