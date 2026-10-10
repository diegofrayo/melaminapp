// NOTE: `objects` is `unknown` because the stored data may come from an older version of the app,
//       or be edited by hand. It's validated when mapped to the domain model.
export type RawScene = {
	id: string;
	version: 1;
	objects: unknown;
	updatedAt: string;
};
