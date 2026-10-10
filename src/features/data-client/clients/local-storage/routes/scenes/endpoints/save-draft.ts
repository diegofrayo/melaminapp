import type { IScenesRepository } from "../../../../../common/types";
import { sceneDraftStorage } from "../../../common/local-storage.db";
import { ScenesDataMapper } from "../data-mapper";

const saveDraft: IScenesRepository["saveDraft"] = async function saveDraft(params) {
	const rawScene = ScenesDataMapper.toRawDraft(params);

	await Promise.resolve(sceneDraftStorage.set(rawScene));

	return ScenesDataMapper.toDomain(rawScene);
};

export default saveDraft;
