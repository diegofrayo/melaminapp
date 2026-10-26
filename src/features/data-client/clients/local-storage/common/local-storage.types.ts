// NOTE: `categories`, `groups` and `objects` are `unknown` because the stored data may come from an
//       older version of the app, or be edited by hand. They are validated when mapped to the domain model.
//       - v2: groups and objects
//       - v3: adds categories. The drafts saved with v2 don't have them, and load without categories.
//       `notes` and `boardSettings` were added later without a new version: the drafts saved before
//       load with empty notes and the default boards.
export type RawSceneDraft = {
	version: 2 | 3;
	categories?: unknown;
	groups: unknown;
	objects: unknown;
	notes?: unknown;
	boardSettings?: unknown;
	updatedAt: string;
};
