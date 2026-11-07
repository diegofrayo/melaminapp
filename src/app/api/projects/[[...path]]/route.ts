import { NextResponse, type NextRequest } from "next/server";

import { ApiError, handleApiError } from "~/features/server/api-route.utils";
import { callBackend } from "~/features/server/backend.client";
import { isProjectId } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ path?: string[] }>;
};

type ProxyMethod = "GET" | "PATCH" | "POST" | "PUT";

const PROJECT_SUB_RESOURCES = ["archive", "duplicate", "scene"];

// Sends the request to the backend with the token of the session, and turns the response of the backend
// into the plain JSON that the `next-api` client expects.
function createProxyHandler(method: ProxyMethod) {
	return async function proxyHandler(
		request: NextRequest,
		context: RouteContext,
	): Promise<NextResponse> {
		try {
			const { path = [] } = await context.params;

			// NOTE: Only the project routes are forwarded. The path is part of the backend URL, so a segment
			//       like `..` could otherwise reach other backend routes with the token of the user.
			if (!isProjectsPath(path)) throw new ApiError(404, "Project not found");

			const accessToken = await getAccessToken(await createSupabaseServerClient());
			const body = await request.text();
			const { status, data } = await callBackend<unknown>({
				accessToken,
				method,
				path: ["/projects", ...path].join("/"),
				...(body === "" ? {} : { body }),
			});

			return NextResponse.json(data, { status });
		} catch (error) {
			return handleApiError(error);
		}
	};
}

export const GET = createProxyHandler("GET");
export const PATCH = createProxyHandler("PATCH");
export const POST = createProxyHandler("POST");
export const PUT = createProxyHandler("PUT");

// --- UTILS ---

// `[]`, `[<project id>]` or `[<project id>, "archive" | "scene"]`
function isProjectsPath(path: string[]): boolean {
	const [projectId, subResource, ...rest] = path;

	if (projectId === undefined) return true;

	return (
		isProjectId(projectId) &&
		rest.length === 0 &&
		(subResource === undefined || PROJECT_SUB_RESOURCES.includes(subResource))
	);
}
