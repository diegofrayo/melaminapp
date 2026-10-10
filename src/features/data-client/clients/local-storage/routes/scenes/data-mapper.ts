import { parseSceneObjects } from "~/features/editor-3d";

import type { SaveSceneDraftParams, Scene } from "../../../../common/types";
import type { RawScene } from "../../common/local-storage.types";

const DRAFT_SCENE_ID = "draft";

export const ScenesDataMapper = {
	toDomain(rawScene: RawScene): Scene {
		return {
			id: rawScene.id,
			objects: parseSceneObjects(rawScene.objects),
			updatedAt: rawScene.updatedAt,
		};
	},

	toRawDraft(params: SaveSceneDraftParams): RawScene {
		return {
			id: DRAFT_SCENE_ID,
			version: 1,
			objects: params.objects,
			updatedAt: new Date().toISOString(),
		};
	},
};
