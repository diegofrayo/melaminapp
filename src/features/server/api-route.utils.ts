import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Error with the HTTP status the API route responds with
export class ApiError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export async function getAuthenticatedUser(supabase: SupabaseClient): Promise<User> {
	const { data } = await supabase.auth.getUser();

	if (data.user === null) {
		throw new ApiError(401, "Unauthorized");
	}

	return data.user;
}

export async function parseJSONBody(request: Request): Promise<unknown> {
	try {
		return (await request.json()) as unknown;
	} catch {
		throw new ApiError(400, "Invalid JSON body");
	}
}

export function handleApiError(error: unknown): NextResponse {
	if (error instanceof ApiError) {
		return NextResponse.json({ message: error.message }, { status: error.status });
	}

	console.error("Unexpected API error:", error);

	return NextResponse.json({ message: "Internal server error" }, { status: 500 });
}

// Relative path of the app, so a redirect can't send the user to another website
export function isAppPath(value: unknown): value is string {
	return typeof value === "string" && value.startsWith("/") && !value.startsWith("//");
}

export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
