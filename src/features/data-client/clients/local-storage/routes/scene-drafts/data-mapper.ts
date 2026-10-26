import { parseSceneDocument } from "~/features/editor-3d";

import type { SaveSceneDraftParams, SceneDraft } from "../../../../common/types";
import type { RawSceneDraft } from "../../common/local-storage.types";

export const SceneDraftsDataMapper = {
	toDomain(rawSceneDraft: RawSceneDraft): SceneDraft {
		const { categories, groups, objects, notes, boardSettings } = parseSceneDocument({
			categories: rawSceneDraft.categories,
			groups: rawSceneDraft.groups,
			objects: rawSceneDraft.objects,
			notes: rawSceneDraft.notes,
			boardSettings: rawSceneDraft.boardSettings,
		});

		return { categories, groups, objects, notes, boardSettings, updatedAt: rawSceneDraft.updatedAt };
	},

	toRaw(params: SaveSceneDraftParams): RawSceneDraft {
		return {
			version: 3,
			categories: params.categories,
			groups: params.groups,
			objects: params.objects,
			notes: params.notes,
			boardSettings: params.boardSettings,
			updatedAt: new Date().toISOString(),
		};
	},
};
