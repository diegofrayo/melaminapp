import type { User } from "../../../common/types";

export type GetSessionResponse = {
	user: User | null;
};

// NOTE: The scene isn't validated by the API, the client validates it
export type GetCloudProjectSceneResponse = {
	// Missing when the API runs an older version
	categories?: unknown[];
	groups: unknown[];
	objects: unknown[];
	// Missing when the API runs an older version
	notes?: unknown;
	// Missing when the API runs an older version
	boardSettings?: unknown;
};

// NOTE: The scene isn't validated by the API, the client validates it
export type GetPublicTemplateResponse = {
	id: string;
	name: string;
	groups: unknown[];
	objects: unknown[];
};
