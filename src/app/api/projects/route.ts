import { NextResponse, type NextRequest } from "next/server";

import { getAuthenticatedUser, handleApiError, parseJSONBody } from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseProjectName } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

// Creates a project of the signed-in user. Body: `{ name }`
export async function POST(request: NextRequest): Promise<NextResponse> {
	try {
		const name = parseProjectName(await parseJSONBody(request));
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const project = await ProjectsService.create({ supabase, name });

		return NextResponse.json(project, { status: 201 });
	} catch (error) {
		return handleApiError(error);
	}
}
