import type { CloudProject, ICloudProjectsRepository } from "../../../../../common/types";
import { apiClient } from "../../../common/next-api.client";

// NOTE: Renaming also moves the scene file, because its name is part of the file path
const updateCloudProject: ICloudProjectsRepository["update"] = async function updateCloudProject(
	projectId,
	params,
) {
	return apiClient.patch<CloudProject>(`/projects/${projectId}`, params);
};

export default updateCloudProject;
