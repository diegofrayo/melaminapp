import type { SupabaseClient } from "@supabase/supabase-js";

import { generateSlug } from "@diegofrayo-pkg/utilities/strings";

import { ApiError } from "../api-route.utils";
import StorageService from "../supabase.storage";
import type { ProjectDetails, ProjectSceneFile, RawProject } from "./projects.types";

// NOTE: The database calls use the client of the signed-in user, so Row Level Security makes sure they
//       only reach their own projects. The files are stored with the service role (private bucket),
//       always under the folder of that user.

const STORAGE_CONFIG = { isPublicBucket: false, contentType: "application/json" } as const;

type CreateProjectParams = {
	supabase: SupabaseClient;
	name: string;
};

async function createProject({ supabase, name }: CreateProjectParams): Promise<ProjectDetails> {
	const { data, error } = await projectsTable(supabase).insert({ name }).select().single<RawProject>();

	if (error) throw error;

	return ProjectsDataMapper.toDomain(data);
}

type RenameProjectParams = {
	supabase: SupabaseClient;
	projectId: string;
	name: string;
};

// NOTE: The name is part of the scene file path, so the file is moved too
async function renameProject({
	supabase,
	projectId,
	name,
}: RenameProjectParams): Promise<ProjectDetails> {
	const project = await findActiveProject(supabase, projectId);
	const fromPath = getSceneFilePath(project);
	const toPath = getSceneFilePath({ ...project, name });
	const isFileMoved = fromPath !== toPath && (await StorageService.fileExists(fromPath, STORAGE_CONFIG));

	if (isFileMoved) {
		await StorageService.moveFile(fromPath, toPath, STORAGE_CONFIG);
	}

	const { data, error } = await projectsTable(supabase)
		.update({ name })
		.eq("id", projectId)
		.select()
		.single<RawProject>();

	if (error) {
		// NOTE: Puts the file back, so it still matches the name in the database
		if (isFileMoved) await StorageService.moveFile(toPath, fromPath, STORAGE_CONFIG);
		throw error;
	}

	return ProjectsDataMapper.toDomain(data);
}

type ArchiveProjectParams = {
	supabase: SupabaseClient;
	projectId: string;
};

// NOTE: The scene file is kept, so an archived project can be restored
async function archiveProject({ supabase, projectId }: ArchiveProjectParams): Promise<ProjectDetails> {
	const { data, error } = await projectsTable(supabase)
		.update({ archived_at: new Date().toISOString() })
		.eq("id", projectId)
		.is("archived_at", null)
		.select()
		.maybeSingle<RawProject>();

	if (error) throw error;
	if (data === null) throw new ApiError(404, "Project not found");

	return ProjectsDataMapper.toDomain(data);
}

type SaveProjectSceneParams = {
	supabase: SupabaseClient;
	projectId: string;
	sceneFile: ProjectSceneFile;
};

async function saveProjectScene({
	supabase,
	projectId,
	sceneFile,
}: SaveProjectSceneParams): Promise<ProjectDetails> {
	const project = await findActiveProject(supabase, projectId);

	await StorageService.uploadFile(getSceneFilePath(project), sceneFile, STORAGE_CONFIG);

	const { data, error } = await projectsTable(supabase)
		.update({ updated_at: new Date().toISOString() })
		.eq("id", projectId)
		.select()
		.single<RawProject>();

	if (error) throw error;

	return ProjectsDataMapper.toDomain(data);
}

const ProjectsService = {
	create: createProject,
	rename: renameProject,
	archive: archiveProject,
	saveScene: saveProjectScene,
};

export default ProjectsService;

// --- MAPPER ---

const ProjectsDataMapper = {
	toDomain(rawProject: RawProject): ProjectDetails {
		return {
			id: rawProject.id,
			name: rawProject.name,
			createdAt: rawProject.created_at,
			updatedAt: rawProject.updated_at,
			archivedAt: rawProject.archived_at,
		};
	},
};

// --- UTILS ---

function projectsTable(supabase: SupabaseClient): ReturnType<SupabaseClient["from"]> {
	return supabase.schema("melamina-3d").from("projects");
}

// Archived projects can't be changed
async function findActiveProject(supabase: SupabaseClient, projectId: string): Promise<RawProject> {
	const { data, error } = await projectsTable(supabase)
		.select()
		.eq("id", projectId)
		.is("archived_at", null)
		.maybeSingle<RawProject>();

	if (error) throw error;
	if (data === null) throw new ApiError(404, "Project not found");

	return data;
}

type GetSceneFilePathParams = Pick<RawProject, "id" | "name" | "user_id">;

function getSceneFilePath({ id, name, user_id: userId }: GetSceneFilePathParams): string {
	return `melamina-3d/projects/${userId}/${generateSlug(name) || "project"}-${id}.json`;
}
