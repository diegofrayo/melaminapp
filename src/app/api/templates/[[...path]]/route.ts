import { NextResponse, type NextRequest } from "next/server";

import { ApiError, handleApiError } from "~/features/server/api-route.utils";
import { callBackend } from "~/features/server/backend.client";
import { isProjectId } from "~/features/server/projects/projects.validators";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

type RouteContext = {
	params: Promise<{ path?: string[] }>;
};

type ProxyMethod = "GET" | "PATCH" | "POST" | "PUT";

const TEMPLATE_SUB_RESOURCES = ["archive", "scene"];

// Sends the request to the backend and turns its response into the plain JSON that the `next-api` client
// expects. `GET /api/templates/public` (the "Plantillas" library) needs no session; the rest go with the
// token of the session, and the backend only lets the admin through.
function createProxyHandler(method: ProxyMethod) {
	return async function proxyHandler(
		request: NextRequest,
		context: RouteContext,
	): Promise<NextResponse> {
		try {
			const { path = [] } = await context.params;

			if (isPublicPath({ method, path })) {
				const { status, data } = await callBackend<unknown>({ method, path: "/public/templates" });

				return NextResponse.json(data, { status });
			}

			// NOTE: Only the template routes are forwarded. The path is part of the backend URL, so a segment
			//       like `..` could otherwise reach other backend routes with the token of the user.
			if (!isTemplatesPath(path)) throw new ApiError(404, "Template not found");

			const accessToken = await getAccessToken(await createSupabaseServerClient());
			const body = await request.text();
			const { status, data } = await callBackend<unknown>({
				accessToken,
				method,
				path: ["/templates", ...path].join("/"),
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

type IsPublicPathParams = {
	method: ProxyMethod;
	path: string[];
};

function isPublicPath({ method, path }: IsPublicPathParams): boolean {
	return method === "GET" && path.length === 1 && path[0] === "public";
}

// `[]`, `["order"]`, `[<template id>]` or `[<template id>, "archive" | "scene"]`
function isTemplatesPath(path: string[]): boolean {
	const [first, subResource, ...rest] = path;

	if (first === undefined) return true;

	if (first === "order") return subResource === undefined;

	return (
		isProjectId(first) &&
		rest.length === 0 &&
		(subResource === undefined || TEMPLATE_SUB_RESOURCES.includes(subResource))
	);
}
