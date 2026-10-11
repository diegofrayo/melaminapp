import type { CloudProject, ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const saveScene: ICloudProjectsRepository["saveScene"] = async function saveScene(projectId, params) {
	return apiClient.put<CloudProject>(`/projects/${projectId}/scene`, params.sceneFileContent);
};

export default saveScene;
