import type { CloudProject, ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const archiveCloudProject: ICloudProjectsRepository["archive"] = async function archiveCloudProject(
	projectId,
) {
	return apiClient.post<CloudProject>(`/projects/${projectId}/archive`);
};

export default archiveCloudProject;
