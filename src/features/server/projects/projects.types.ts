// --- DOMAIN MODELS ---

export type ProjectDetails = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
	archivedAt: string | null;
};

// Same format as the scene files exported from the editor, so they can be imported back
export type ProjectSceneFile = {
	app: "melaminapp";
	version: number;
	categories: unknown[];
	groups: unknown[];
	objects: unknown[];
	notes: string;
	// Not validated, like the objects. Missing in the files saved before the "Tableros" modal existed.
	boardSettings?: Record<string, unknown>;
};

// --- RAW ---

// Row of the "melamina-3d"."projects" table
export type RawProject = {
	id: string;
	name: string;
	user_id: string;
	created_at: string;
	updated_at: string;
	archived_at: string | null;
};
