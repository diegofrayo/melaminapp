import { create } from "zustand";

import type { Project } from "~/features/data-client";
import type { SceneDocument } from "~/features/editor-3d";

type CurrentProject = Pick<Project, "id" | "name">;

// The project opened in the editor. It's not part of the scene document, so it's never included in
// the undo history. `savedSnapshot` is the scene as it was last saved, to detect unsaved changes.
type CurrentProjectState = {
	project: CurrentProject | null;
	savedSnapshot: string | null;
};

export const useCurrentProjectStore = create<CurrentProjectState>()(() => ({
	project: null,
	savedSnapshot: null,
}));

export function setCurrentProject(project: Pick<Project, "id" | "name" | "document">): void {
	useCurrentProjectStore.setState({
		project: { id: project.id, name: project.name },
		savedSnapshot: serializeSceneDocument(project.document),
	});
}

export function renameCurrentProject(name: string): void {
	useCurrentProjectStore.setState((state) => ({
		project: state.project === null ? null : { ...state.project, name },
	}));
}

export function clearCurrentProject(): void {
	useCurrentProjectStore.setState({ project: null, savedSnapshot: null });
}

export function serializeSceneDocument({ groups, objects }: SceneDocument): string {
	return JSON.stringify({ groups, objects });
}
