// NOTE: `objects` and `groups` are `unknown` because the stored data may come from an older version
//       of the app, or be edited by hand. They are validated when mapped to the domain model.
//       - v1: objects only
//       - v2: adds groups
export type RawScene = {
	id: string;
	version: 1 | 2;
	groups?: unknown;
	objects: unknown;
	projectId?: string | null;
	updatedAt: string;
};

export type RawProject = {
	id: string;
	name: string;
	version: 2;
	groups: unknown;
	objects: unknown;
	createdAt: string;
	updatedAt: string;
};
