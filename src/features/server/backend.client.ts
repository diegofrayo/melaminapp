import { throwError } from "@diegofrayo-pkg/utilities/errors";

import { EnvVars } from "~/constants";

import { ApiError } from "./api-route.utils";

type BackendResponseBody<Data> = {
	data?: Data;
	// The backend sends the message of a 4xx error in `details`
	error?: { details?: string };
};

type CallBackendParams = {
	method: "GET" | "PATCH" | "POST" | "PUT";
	// Relative to the melaminapp module of the backend, e.g. `/projects/<id>/scene`
	path: string;
	// Omitted only for the public routes (`/public/*`)
	accessToken?: string;
	// Already JSON, it's sent as it is
	body?: string;
};

type CallBackendReturn<Data> = {
	status: number;
	data: Data;
};

// Calls the melaminapp module of the backend, as the signed-in user when there's a token. Only for the server: the browser goes
// through `/api/projects/*`, because only Next.js can refresh the session cookies.
export async function callBackend<Data>({
	accessToken,
	method,
	path,
	body,
}: CallBackendParams): Promise<CallBackendReturn<Data>> {
	const baseURL = EnvVars.BACKEND_URL || throwError("Invalid 'BACKEND_URL' env var.");
	const response = await fetch(`${baseURL}/melaminapp${path}`, {
		method,
		cache: "no-store",
		headers: {
			...(accessToken === undefined ? {} : { Authorization: `Bearer ${accessToken}` }),
			...(body === undefined ? {} : { "Content-Type": "application/json" }),
		},
		...(body === undefined ? {} : { body }),
	});
	const responseBody = (await response.json().catch(() => null)) as BackendResponseBody<Data> | null;

	if (response.ok && responseBody?.data !== undefined) {
		return { status: response.status, data: responseBody.data };
	}

	if (response.status >= 400 && response.status < 500) {
		throw new ApiError(response.status, responseBody?.error?.details ?? "Request failed");
	}

	console.error("Unexpected backend response:", method, path, response.status);

	throw new ApiError(500, "Internal server error");
}
