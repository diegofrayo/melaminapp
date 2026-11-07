import type {
	CloudProject,
	CloudProjectScene,
	CreateCloudProjectParams,
	ICloudProjectsRepository,
	SaveCloudProjectSceneParams,
	UpdateCloudProjectParams,
} from "../../../../common/types";
import archiveCloudProject from "./endpoints/archive";
import createCloudProject from "./endpoints/create";
import duplicateCloudProject from "./endpoints/duplicate";
import findScene from "./endpoints/find-scene";
import saveScene from "./endpoints/save-scene";
import updateCloudProject from "./endpoints/update";

class CloudProjectsRepository implements ICloudProjectsRepository {
	create(params: CreateCloudProjectParams): Promise<CloudProject> {
		return createCloudProject(params);
	}

	update(projectId: CloudProject["id"], params: UpdateCloudProjectParams): Promise<CloudProject> {
		return updateCloudProject(projectId, params);
	}

	archive(projectId: CloudProject["id"]): Promise<CloudProject> {
		return archiveCloudProject(projectId);
	}

	duplicate(projectId: CloudProject["id"]): Promise<CloudProject> {
		return duplicateCloudProject(projectId);
	}

	findScene(projectId: CloudProject["id"]): Promise<CloudProjectScene> {
		return findScene(projectId);
	}

	saveScene(projectId: CloudProject["id"], params: SaveCloudProjectSceneParams): Promise<CloudProject> {
		return saveScene(projectId, params);
	}
}

export default CloudProjectsRepository;
