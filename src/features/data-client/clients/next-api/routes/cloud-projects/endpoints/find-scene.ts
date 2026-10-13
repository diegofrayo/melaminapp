import { parseSceneDocument } from "~/features/editor-3d";

import type { ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";
import type { GetCloudProjectSceneResponse } from "../../../common/next-api.types";

// NOTE: The scene comes from a file in the storage, so it's validated like an imported one
const findScene: ICloudProjectsRepository["findScene"] = async function findScene(projectId) {
	const response = await apiClient.get<GetCloudProjectSceneResponse>(`/projects/${projectId}/scene`);

	return parseSceneDocument(response);
};

export default findScene;
