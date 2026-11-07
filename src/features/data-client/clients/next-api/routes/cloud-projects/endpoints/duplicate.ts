import type { CloudProject, ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const duplicateCloudProject: ICloudProjectsRepository["duplicate"] =
	async function duplicateCloudProject(projectId) {
		return apiClient.post<CloudProject>(`/projects/${projectId}/duplicate`);
	};

export default duplicateCloudProject;
