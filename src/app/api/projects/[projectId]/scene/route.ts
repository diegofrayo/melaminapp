import { NextResponse, type NextRequest } from "next/server";

import {
	ApiError,
	getAuthenticatedUser,
	handleApiError,
	parseJSONBody,
} from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseProjectId, parseProjectSceneFile } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ projectId: string }>;
};

// Returns the scene of a project, as it's stored in the private bucket (`{ categories, groups, objects, notes, boardSettings }`).
// The scene is empty when the project was created but its scene was never saved.
export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
	try {
		const projectId = parseProjectId((await context.params).projectId);
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const result = await ProjectsService.findWithScene({ supabase, projectId });

		if (result === null) throw new ApiError(404, "Project not found");

		return NextResponse.json({
			categories: result.sceneFile?.categories ?? [],
			groups: result.sceneFile?.groups ?? [],
			objects: result.sceneFile?.objects ?? [],
			notes: result.sceneFile?.notes ?? "",
			boardSettings: result.sceneFile?.boardSettings ?? null,
		});
	} catch (error) {
		return handleApiError(error);
	}
}

// Saves the scene of a project as a JSON file in the private bucket.
// Body: the scene file, in the same format the editor exports (`{ app, version, categories, groups, objects, notes, boardSettings }`).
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
