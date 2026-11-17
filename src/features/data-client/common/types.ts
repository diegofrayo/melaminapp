import type { BoardSettings, SceneCategory, SceneGroup, SceneObject } from "~/features/editor-3d";

// --- DOMAIN MODELS ---

// Scene autosaved in the browser after every change, so a reload doesn't lose the work
export type SceneDraft = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
	notes: string;
	boardSettings: BoardSettings;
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

// Scene of a cloud project, as it was last saved
export type CloudProjectScene = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
	notes: string;
	boardSettings: BoardSettings;
};

export type User = {
	id: string;
	email: string;
	// The only user who can manage the templates ("/templates")
	isAdmin: boolean;
};

// Template of the "Plantillas" library, stored in Supabase (managed by the admin on "/templates")
export type Template = {
	id: string;
	name: string;
	// Order in the "Plantillas" library (ascending)
	position: number;
	createdAt: string;
	updatedAt: string;
	archivedAt: string | null;
};

// What every user of the editor gets of a template: what's needed to insert it
export type PublicTemplate = {
	id: Template["id"];
	name: Template["name"];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// --- ENDPOINTS ---

export type SaveSceneDraftParams = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
	notes: string;
	boardSettings: BoardSettings;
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

export type CreateTemplateParams = {
	name: Template["name"];
};

export type UpdateTemplateParams = {
	name: Template["name"];
};

export type SaveTemplateSceneParams = {
	// Scene file, as exported by the editor
	sceneFileContent: string;
};

export type ReorderTemplatesParams = {
	// Every template id, in the new order
	ids: Template["id"][];
};

export type SendMagicLinkParams = {
	email: User["email"];
	// Page where the user lands after opening the link. The home when it's omitted.
	redirectPath?: string;
};

// --- REPOSITORIES ---

// NOTE: Signed-in users have a draft per project (the id of the editor URL). Anonymous users can't
//       save projects, so they have a single draft, read and written with a `null` project id.
export interface ISceneDraftsRepository {
	// Returns `null` when nothing was saved yet
	findByProjectId: (projectId: string | null) => Promise<SceneDraft | null>;
	save: (projectId: string | null, params: SaveSceneDraftParams) => Promise<SceneDraft>;
	delete: (projectId: string | null) => Promise<void>;
	// Calls `onChange` with the draft of the project (`null` when it's deleted) every time another tab of
	// this browser saves or deletes it. Returns the function that stops listening.
	subscribe: (projectId: string, onChange: (draft: SceneDraft | null) => void) => () => void;
}

// Projects of the signed-in user, stored in Supabase
export interface ICloudProjectsRepository {
	create: (params: CreateCloudProjectParams) => Promise<CloudProject>;
	update: (projectId: CloudProject["id"], params: UpdateCloudProjectParams) => Promise<CloudProject>;
	// Archived projects are hidden from the projects list, and can't be renamed or saved
	archive: (projectId: CloudProject["id"]) => Promise<CloudProject>;
	// Creates a new project named "<name> (copia)", with a copy of the last saved scene of the source
	duplicate: (projectId: CloudProject["id"]) => Promise<CloudProject>;
	findScene: (projectId: CloudProject["id"]) => Promise<CloudProjectScene>;
	saveScene: (
		projectId: CloudProject["id"],
		params: SaveCloudProjectSceneParams,
	) => Promise<CloudProject>;
}

// NOTE: Every method but `findAllPublic` is only for the admin (the API responds `403` to anyone else)
export interface ITemplatesRepository {
	// The non-archived templates, in their order, for the "Plantillas" library of any user
	findAllPublic: () => Promise<PublicTemplate[]>;
	findAll: () => Promise<Template[]>;
	// An empty template at the end of the list
	create: (params: CreateTemplateParams) => Promise<Template>;
	update: (templateId: Template["id"], params: UpdateTemplateParams) => Promise<Template>;
	// Archived templates are hidden from the list and the library, and can't be renamed or saved
	archive: (templateId: Template["id"]) => Promise<Template>;
	saveScene: (templateId: Template["id"], params: SaveTemplateSceneParams) => Promise<Template>;
	// Returns the templates in their new order
	reorder: (params: ReorderTemplatesParams) => Promise<Template[]>;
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
	templates: ITemplatesRepository;
};
