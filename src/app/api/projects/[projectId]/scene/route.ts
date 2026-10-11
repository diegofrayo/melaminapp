import { NextResponse, type NextRequest } from "next/server";

import { getAuthenticatedUser, handleApiError, parseJSONBody } from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseProjectId, parseProjectSceneFile } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ projectId: string }>;
};

// Saves the scene of a project as a JSON file in the private bucket.
// Body: the scene file, in the same format the editor exports (`{ app, version, groups, objects }`).
export async function PUT(request: NextRequest, context: RouteContext): Promise<NextResponse> {
	try {
		const projectId = parseProjectId((await context.params).projectId);
		const sceneFile = parseProjectSceneFile(await parseJSONBody(request));
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const project = await ProjectsService.saveScene({ supabase, projectId, sceneFile });

		return NextResponse.json(project);
	} catch (error) {
		return handleApiError(error);
	}
}
