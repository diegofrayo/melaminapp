import { NextResponse, type NextRequest } from "next/server";

import { getAuthenticatedUser, handleApiError } from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseProjectId } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ projectId: string }>;
};

// Archives a project. Archived projects can't be renamed or saved.
export async function POST(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
	try {
		const projectId = parseProjectId((await context.params).projectId);
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const project = await ProjectsService.archive({ supabase, projectId });

		return NextResponse.json(project);
	} catch (error) {
		return handleApiError(error);
	}
}
