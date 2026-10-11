import type { ISceneDraftsRepository } from "../../../../../common/types";
import { getSceneDraftStorage } from "../../../common/local-storage.db";
import { SceneDraftsDataMapper } from "../data-mapper";

const findByOwner: ISceneDraftsRepository["findByOwner"] = async function findByOwner(owner) {
	const rawSceneDraft = await Promise.resolve(getSceneDraftStorage(owner).get());

	return rawSceneDraft === null ? null : SceneDraftsDataMapper.toDomain(rawSceneDraft);
};

export default findByOwner;
