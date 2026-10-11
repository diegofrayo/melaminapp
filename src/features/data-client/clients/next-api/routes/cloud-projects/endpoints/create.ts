import type { CloudProject, ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

const createCloudProject: ICloudProjectsRepository["create"] = async function createCloudProject(
	params,
) {
	return apiClient.post<CloudProject>("/projects", params);
};

export default createCloudProject;
