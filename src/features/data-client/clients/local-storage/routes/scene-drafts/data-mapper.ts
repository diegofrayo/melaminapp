import { parseSceneDocument } from "~/features/editor-3d";

import type { SaveSceneDraftParams, SceneDraft } from "../../../../common/types";
import type { RawSceneDraft } from "../../common/local-storage.types";

export const SceneDraftsDataMapper = {
	toDomain(rawSceneDraft: RawSceneDraft): SceneDraft {
		const { groups, objects } = parseSceneDocument({
			groups: rawSceneDraft.groups,
			objects: rawSceneDraft.objects,
		});

		return { groups, objects, updatedAt: rawSceneDraft.updatedAt };
	},

	toRaw(params: SaveSceneDraftParams): RawSceneDraft {
		return {
			version: 2,
			groups: params.groups,
			objects: params.objects,
			updatedAt: new Date().toISOString(),
		};
	},
};
