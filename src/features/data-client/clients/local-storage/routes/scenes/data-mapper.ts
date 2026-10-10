import { parseSceneDocument } from "~/features/editor-3d";

import type { SaveSceneDraftParams, Scene } from "../../../../common/types";
import type { RawScene } from "../../common/local-storage.types";

const DRAFT_SCENE_ID = "draft";

export const ScenesDataMapper = {
	toDomain(rawScene: RawScene): Scene {
		const { groups, objects } = parseSceneDocument({
			groups: rawScene.groups,
			objects: rawScene.objects,
		});

		return {
			id: rawScene.id,
			groups,
			objects,
			projectId: rawScene.projectId ?? null,
			updatedAt: rawScene.updatedAt,
		};
	},

	toRawDraft(params: SaveSceneDraftParams): RawScene {
		return {
			id: DRAFT_SCENE_ID,
			version: 2,
			groups: params.groups,
			objects: params.objects,
			projectId: params.projectId,
			updatedAt: new Date().toISOString(),
		};
	},
};
