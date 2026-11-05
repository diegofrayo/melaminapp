import { NextResponse } from "next/server";

// Error with the HTTP status the API route responds with
export class ApiError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.status = status;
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
