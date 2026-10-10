import type { SceneGroup, SceneObject } from "~/features/editor-3d";

// --- DOMAIN MODELS ---

export type Scene = {
	id: string;
	groups: SceneGroup[];
	objects: SceneObject[];
	updatedAt: string;
};

// --- ENDPOINTS ---

export type SaveSceneDraftParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
};

// --- REPOSITORIES ---

export interface IScenesRepository {
	// The scene being edited, autosaved on every change. Returns `null` when nothing was saved yet.
	findDraft: () => Promise<Scene | null>;
	saveDraft: (params: SaveSceneDraftParams) => Promise<Scene>;
}

// --- UTILS ---

export type DataSource = "local-storage";

export type DataClient = {
	scenes: IScenesRepository;
};
