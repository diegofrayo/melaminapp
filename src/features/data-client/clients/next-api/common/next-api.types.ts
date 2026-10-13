import type { User } from "../../../common/types";

export type GetSessionResponse = {
	user: User | null;
};

// NOTE: The scene isn't validated by the API, the client validates it
export type GetCloudProjectSceneResponse = {
	groups: unknown[];
	objects: unknown[];
};
