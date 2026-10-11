// NOTE: `objects` and `groups` are `unknown` because the stored data may come from an older version
//       of the app, or be edited by hand. They are validated when mapped to the domain model.
export type RawSceneDraft = {
	version: 2;
	groups: unknown;
	objects: unknown;
	updatedAt: string;
};
