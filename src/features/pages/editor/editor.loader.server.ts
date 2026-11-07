import { cache } from "react";

import { ApiError } from "~/features/server/api-route.utils";
import { callBackend } from "~/features/server/backend.client";
import type { ProjectWithScene } from "~/features/server/projects/projects.types";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

import type { EditorPageProject } from "./editor.types";

type LoadEditorPageReturn = {
	isSignedIn: boolean;
	// `null` for a new project, or when nobody is signed in (anonymous users can't save projects)
	project: EditorPageProject | null;
};

// NOTE: Cached per request, because both the route's metadata and its page call it
export const loadEditorPage = cache(async function loadEditorPage(
	projectId: string,
): Promise<LoadEditorPageReturn> {
	const supabase = await createSupabaseServerClient();
	const { data } = await supabase.auth.getUser();

	if (data.user === null) return { isSignedIn: false, project: null };

	const accessToken = await getAccessToken(supabase);
	const result = await findProjectWithScene({ accessToken, projectId });

	if (result === null) return { isSignedIn: true, project: null };

	return {
		isSignedIn: true,
		project: { id: result.project.id, name: result.project.name, ...result.scene },
	};
});

// --- UTILS ---

type FindProjectWithSceneParams = {
	accessToken: string;
	projectId: string;
};

// Returns `null` when the project doesn't exist, belongs to another user or is archived
async function findProjectWithScene({
	accessToken,
	projectId,
}: FindProjectWithSceneParams): Promise<ProjectWithScene | null> {
	try {
		const { data } = await callBackend<ProjectWithScene>({
			accessToken,
			method: "GET",
			path: `/projects/${projectId}`,
		});

		return data;
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) return null;
		throw error;
	}
}
