import ProjectsService from "~/features/server/projects/projects.service";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

import type { EditorPageProject } from "./editor.types";

type LoadEditorPageReturn = {
	isSignedIn: boolean;
	// `null` for a new project, or when nobody is signed in (anonymous users can't save projects)
	project: EditorPageProject | null;
};

export async function loadEditorPage(projectId: string): Promise<LoadEditorPageReturn> {
	const supabase = await createSupabaseServerClient();
	const { data } = await supabase.auth.getUser();

	if (data.user === null) return { isSignedIn: false, project: null };

	const result = await ProjectsService.findWithScene({ supabase, projectId });

	if (result === null) return { isSignedIn: true, project: null };

	return {
		isSignedIn: true,
		project: {
			id: result.project.id,
			name: result.project.name,
			categories: result.sceneFile?.categories ?? [],
			groups: result.sceneFile?.groups ?? [],
			objects: result.sceneFile?.objects ?? [],
			notes: result.sceneFile?.notes ?? "",
			boardSettings: result.sceneFile?.boardSettings ?? null,
		},
	};
}
