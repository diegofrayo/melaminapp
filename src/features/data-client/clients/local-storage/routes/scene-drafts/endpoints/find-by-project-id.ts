import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorage } from "../../../common/local-storage.db";
import { SceneDraftsDataMapper } from "../data-mapper";

const findByProjectId: ISceneDraftsRepository["findByProjectId"] = async function findByProjectId(
	projectId,
) {
	const rawSceneDraft = await Promise.resolve(getSceneDraftStorage(projectId).get());

	return rawSceneDraft === null ? null : SceneDraftsDataMapper.toDomain(rawSceneDraft);
};

export default findByProjectId;
