import type { IProjectsRepository, UpdateProjectParams } from "../../../../../common/types";
import { projectsStorage } from "../../../common/local-storage.db";
import type { RawProject } from "../../../common/local-storage.types";
import { ProjectsDataMapper } from "../data-mapper";

const updateProject: IProjectsRepository["update"] = async function updateProject(projectId, params) {
	const rawProjects = await Promise.resolve(projectsStorage.get());
	const existingProject = rawProjects.find((project) => project.id === projectId);

	if (existingProject === undefined) {
		throw new Error(`Project not found: ${projectId}`);
	}

	const rawProject = UpdateProjectDataMapper.toRaw(params, existingProject);

	projectsStorage.set(rawProjects.map((project) => (project.id === projectId ? rawProject : project)));

	return ProjectsDataMapper.toDomain(rawProject);
};

export default updateProject;

// --- MAPPER ---

const UpdateProjectDataMapper = {
	toRaw(params: UpdateProjectParams, existingProject: RawProject): RawProject {
		return {
			...existingProject,
			name: params.name ?? existingProject.name,
			groups: params.document?.groups ?? existingProject.groups,
			objects: params.document?.objects ?? existingProject.objects,
			updatedAt: new Date().toISOString(),
		};
	},
};
