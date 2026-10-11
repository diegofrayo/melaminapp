import type { SceneDocument, SceneGroup, SceneObject } from "~/features/editor-3d";

// --- DOMAIN MODELS ---

export type Scene = {
	id: string;
	groups: SceneGroup[];
	objects: SceneObject[];

	// Project of the editor URL the scene belongs to (saved or not)
	projectId: string | null;
	updatedAt: string;
};

export type Project = {
	id: string;
	name: string;
	document: SceneDocument;
	createdAt: string;
	updatedAt: string;
};

// Project stored in Supabase. Its scene is a JSON file in the storage, not part of this model.
export type CloudProject = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
	archivedAt: string | null;
};

export type User = {
	id: string;
	email: string;
};

// --- ENDPOINTS ---

export type SaveSceneDraftParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	projectId: string | null;
};

export type CreateProjectParams = {
	name: string;
	document: SceneDocument;
};

export type UpdateProjectParams = Partial<CreateProjectParams>;

export type CreateCloudProjectParams = {
	// The id of the editor URL, so the project keeps it once it's saved
	id: CloudProject["id"];
	name: CloudProject["name"];
};

export type UpdateCloudProjectParams = {
	name: CloudProject["name"];
};

export type SaveCloudProjectSceneParams = {
	// Scene file, as exported by the editor
	sceneFileContent: string;
};

export type SendMagicLinkParams = {
	email: User["email"];
	// Page where the user lands after opening the link. The home when it's omitted.
	redirectPath?: string;
};

// --- REPOSITORIES ---

export interface IScenesRepository {
	// The scene being edited, autosaved on every change. Returns `null` when nothing was saved yet.
	findDraft: () => Promise<Scene | null>;
	saveDraft: (params: SaveSceneDraftParams) => Promise<Scene>;
}

export interface IProjectsRepository {
	// Sorted by the last update, most recent first
	findAll: () => Promise<Project[]>;
	findById: (projectId: Project["id"]) => Promise<Project>;
	create: (params: CreateProjectParams) => Promise<Project>;
	update: (projectId: Project["id"], params: UpdateProjectParams) => Promise<Project>;
	delete: (projectId: Project["id"]) => Promise<void>;
}

// Projects of the signed-in user, stored in Supabase
export interface ICloudProjectsRepository {
	create: (params: CreateCloudProjectParams) => Promise<CloudProject>;
	update: (projectId: CloudProject["id"], params: UpdateCloudProjectParams) => Promise<CloudProject>;
	// Archived projects are hidden from the projects list, and can't be renamed or saved
	archive: (projectId: CloudProject["id"]) => Promise<CloudProject>;
	saveScene: (
		projectId: CloudProject["id"],
		params: SaveCloudProjectSceneParams,
	) => Promise<CloudProject>;
}

export interface IAuthRepository {
	// The signed-in user. Returns `null` when nobody is signed in.
	findCurrentUser: () => Promise<User | null>;
	// Emails a link that signs the user in when it's opened in this browser
	sendMagicLink: (params: SendMagicLinkParams) => Promise<void>;
	signOut: () => Promise<void>;
}

// --- UTILS ---

export type DataSource = "local-storage";

export type DataClient = {
	auth: IAuthRepository;
	cloudProjects: ICloudProjectsRepository;
	projects: IProjectsRepository;
	scenes: IScenesRepository;
};
