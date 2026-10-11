import type { SceneDocument, SceneGroup, SceneObject } from "~/features/editor-3d";

// --- DOMAIN MODELS ---

export type Scene = {
	id: string;
	groups: SceneGroup[];
	objects: SceneObject[];

	// Project the scene belongs to, when it was opened from (or saved as) a project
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

export type SendMagicLinkParams = {
	email: User["email"];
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
	projects: IProjectsRepository;
	scenes: IScenesRepository;
};
