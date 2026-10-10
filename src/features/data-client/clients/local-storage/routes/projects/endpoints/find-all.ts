import type { IProjectsRepository } from "../../../../../common/types";
import { projectsStorage } from "../../../common/local-storage.db";
import { ProjectsDataMapper } from "../data-mapper";

const findAll: IProjectsRepository["findAll"] = async function findAll() {
	const rawProjects = await Promise.resolve(projectsStorage.get());

	return rawProjects
		.map((rawProject) => ProjectsDataMapper.toDomain(rawProject))
		.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
};

export default findAll;
