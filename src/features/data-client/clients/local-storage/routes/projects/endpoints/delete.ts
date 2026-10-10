import type { IProjectsRepository } from "../../../../../common/types";
import { projectsStorage } from "../../../common/local-storage.db";

const deleteProject: IProjectsRepository["delete"] = async function deleteProject(projectId) {
	const rawProjects = await Promise.resolve(projectsStorage.get());

	projectsStorage.set(rawProjects.filter((project) => project.id !== projectId));
};

export default deleteProject;
