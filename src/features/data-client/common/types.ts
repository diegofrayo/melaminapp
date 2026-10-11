import type { SceneGroup, SceneObject } from "~/features/editor-3d";

// --- DOMAIN MODELS ---

// Scene autosaved in the browser after every change, so a reload doesn't lose the work
export type SceneDraft = {
	groups: SceneGroup[];
	objects: SceneObject[];
	updatedAt: string;
};

// NOTE: Signed-in users have a draft per project (the id of the editor URL). Anonymous users can't
//       save projects, so they have a single draft (`null`).
export type SceneDraftOwner = string | null;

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
};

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

export interface ISceneDraftsRepository {
	// Returns `null` when nothing was saved yet
	findByOwner: (owner: SceneDraftOwner) => Promise<SceneDraft | null>;
	save: (owner: SceneDraftOwner, params: SaveSceneDraftParams) => Promise<SceneDraft>;
	delete: (owner: SceneDraftOwner) => Promise<void>;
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
	sceneDrafts: ISceneDraftsRepository;
};
