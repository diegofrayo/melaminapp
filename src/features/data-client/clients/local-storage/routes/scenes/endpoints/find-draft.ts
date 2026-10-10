import type { IScenesRepository } from "../../../../../common/types";
import { sceneDraftStorage } from "../../../common/local-storage.db";
import { ScenesDataMapper } from "../data-mapper";

const findDraft: IScenesRepository["findDraft"] = async function findDraft() {
	const rawScene = await Promise.resolve(sceneDraftStorage.get());

	return rawScene === null ? null : ScenesDataMapper.toDomain(rawScene);
};

export default findDraft;
