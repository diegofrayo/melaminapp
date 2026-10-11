import { NextResponse, type NextRequest } from "next/server";

import { getAuthenticatedUser, handleApiError, parseJSONBody } from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseProjectId, parseProjectName } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ projectId: string }>;
};

// Edits the details of a project (its name). Body: `{ name }`
export async function PATCH(request: NextRequest, context: RouteContext): Promise<NextResponse> {
	try {
		const projectId = parseProjectId((await context.params).projectId);
		const name = parseProjectName(await parseJSONBody(request));
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const project = await ProjectsService.rename({ supabase, projectId, name });

		return NextResponse.json(project);
	} catch (error) {
		return handleApiError(error);
	}
}
