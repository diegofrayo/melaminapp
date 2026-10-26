// Project saved in Supabase, opened from the editor URL. The scene isn't validated yet, the editor
// validates it when it restores it.
export type EditorPageProject = {
	id: string;
	name: string;
	categories: unknown[];
	groups: unknown[];
	objects: unknown[];
	notes: string;
	// `null` in the files saved before the "Tableros" modal existed
	boardSettings: Record<string, unknown> | null;
};
