import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorage } from "../../../common/local-storage.db";

const deleteSceneDraft: ISceneDraftsRepository["delete"] = async function deleteSceneDraft(owner) {
	await Promise.resolve(getSceneDraftStorage(owner).remove());
};

export default deleteSceneDraft;
