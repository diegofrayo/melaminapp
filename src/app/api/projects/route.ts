import { NextResponse, type NextRequest } from "next/server";

import { getAuthenticatedUser, handleApiError, parseJSONBody } from "~/features/server/api-route.utils";
import ProjectsService from "~/features/server/projects/projects.service";
import { parseNewProjectId, parseProjectName } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

// Lists the projects of the signed-in user, without the archived ones
export async function GET(): Promise<NextResponse> {
	try {
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const projects = await ProjectsService.findAll({ supabase });

		return NextResponse.json(projects);
	} catch (error) {
		return handleApiError(error);
	}
}

// Creates a project of the signed-in user. Body: `{ id?, name }`
export async function POST(request: NextRequest): Promise<NextResponse> {
	try {
		const body = await parseJSONBody(request);
		const id = parseNewProjectId(body);
		const name = parseProjectName(body);
		const supabase = await createSupabaseServerClient();
		await getAuthenticatedUser(supabase);

		const project = await ProjectsService.create({
			supabase,
			name,
			...(id === undefined ? {} : { id }),
		});

		return NextResponse.json(project, { status: 201 });
	} catch (error) {
		return handleApiError(error);
	}
}
