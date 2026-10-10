import type {
	CreateProjectParams,
	IProjectsRepository,
	Project,
	UpdateProjectParams,
} from "../../../../common/types";
import createProject from "./endpoints/create";
import deleteProject from "./endpoints/delete";
import findAll from "./endpoints/find-all";
import findById from "./endpoints/find-by-id";
import updateProject from "./endpoints/update";

class ProjectsRepository implements IProjectsRepository {
	findAll(): Promise<Project[]> {
		return findAll();
	}

	findById(projectId: Project["id"]): Promise<Project> {
		return findById(projectId);
	}

	create(params: CreateProjectParams): Promise<Project> {
		return createProject(params);
	}

	update(projectId: Project["id"], params: UpdateProjectParams): Promise<Project> {
		return updateProject(projectId, params);
	}

	delete(projectId: Project["id"]): Promise<void> {
		return deleteProject(projectId);
	}
}

export default ProjectsRepository;
