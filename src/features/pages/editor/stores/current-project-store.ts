import { create } from "zustand";

import type { CloudProject } from "~/features/data-client";
import type { SceneDocument } from "~/features/editor-3d";

type CurrentProject = Pick<CloudProject, "id" | "name">;

// The project opened in the editor, once it's saved in Supabase (`null` before the first save).
// It's not part of the scene document, so it's never included in the undo history. `savedSnapshot` is the scene as it was last saved, to detect unsaved changes.
// `isOutOfSync` is `true` when the project was opened from a draft different from the scene saved in Supabase, until it's saved or synced.
type CurrentProjectState = {
	project: CurrentProject | null;
	savedSnapshot: string | null;
	isOutOfSync: boolean;
};

export const useCurrentProjectStore = create<CurrentProjectState>()(() => ({
	project: null,
	savedSnapshot: null,
	isOutOfSync: false,
}));

type SetCurrentProjectParams = Pick<CloudProject, "id" | "name"> & {
	document: SceneDocument;
};

export function setCurrentProject(project: SetCurrentProjectParams): void {
	useCurrentProjectStore.setState({
		project: { id: project.id, name: project.name },
		savedSnapshot: serializeSceneDocument(project.document),
		isOutOfSync: false,
	});
}

export function markCurrentProjectAsOutOfSync(): void {
	useCurrentProjectStore.setState({ isOutOfSync: true });
}

export function renameCurrentProject(name: string): void {
	useCurrentProjectStore.setState((state) => ({
		project: state.project === null ? null : { ...state.project, name },
	}));
}

export function clearCurrentProject(): void {
	useCurrentProjectStore.setState({ project: null, savedSnapshot: null, isOutOfSync: false });
}

export function serializeSceneDocument({ categories, groups, objects }: SceneDocument): string {
	return JSON.stringify({ categories, groups, objects });
}
