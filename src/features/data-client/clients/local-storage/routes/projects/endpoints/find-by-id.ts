import type { IProjectsRepository } from "../../../../../common/types";
import { projectsStorage } from "../../../common/local-storage.db";
import { ProjectsDataMapper } from "../data-mapper";

const findById: IProjectsRepository["findById"] = async function findById(projectId) {
	const rawProjects = await Promise.resolve(projectsStorage.get());
	const rawProject = rawProjects.find((project) => project.id === projectId);

	if (rawProject === undefined) {
		throw new Error(`Project not found: ${projectId}`);
	}

	return ProjectsDataMapper.toDomain(rawProject);
};

export default findById;
