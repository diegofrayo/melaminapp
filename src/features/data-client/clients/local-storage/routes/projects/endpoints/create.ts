import type { CreateProjectParams, IProjectsRepository } from "../../../../../common/types";
import { projectsStorage } from "../../../common/local-storage.db";
import type { RawProject } from "../../../common/local-storage.types";
import { ProjectsDataMapper } from "../data-mapper";

const createProject: IProjectsRepository["create"] = async function createProject(params) {
	const rawProjects = await Promise.resolve(projectsStorage.get());
	const rawProject = CreateProjectDataMapper.toRaw(params);

	projectsStorage.set([...rawProjects, rawProject]);

	return ProjectsDataMapper.toDomain(rawProject);
};

export default createProject;

// --- MAPPER ---

const CreateProjectDataMapper = {
	toRaw(params: CreateProjectParams): RawProject {
		const now = new Date().toISOString();

		return {
			id: crypto.randomUUID(),
			name: params.name,
			version: 2,
			groups: params.document.groups,
			objects: params.document.objects,
			createdAt: now,
			updatedAt: now,
		};
	},
};
