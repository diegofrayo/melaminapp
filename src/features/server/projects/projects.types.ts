// Project as the backend returns it
export type ProjectDetails = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
	archivedAt: string | null;
};

// Scene of a project as the backend returns it. Not validated, the editor validates it when it opens it.
type ProjectScene = {
	categories: unknown[];
	groups: unknown[];
	objects: unknown[];
	notes: string;
	// `null` in the files saved before the "Tableros" modal existed
	boardSettings: Record<string, unknown> | null;
};

export type ProjectWithScene = {
	project: ProjectDetails;
	scene: ProjectScene;
};
