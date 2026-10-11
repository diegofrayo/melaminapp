import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorage } from "../../../common/local-storage.db";
import { SceneDraftsDataMapper } from "../data-mapper";

const saveSceneDraft: ISceneDraftsRepository["save"] = async function saveSceneDraft(owner, params) {
	const rawSceneDraft = SceneDraftsDataMapper.toRaw(params);

	await Promise.resolve(getSceneDraftStorage(owner).set(rawSceneDraft));

	return SceneDraftsDataMapper.toDomain(rawSceneDraft);
};

export default saveSceneDraft;
