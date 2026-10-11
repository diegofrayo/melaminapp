// Calls the app's own API routes (`/api/*`). Throws with the message of the error response.
async function request<Response>(
	method: "GET" | "PATCH" | "POST" | "PUT",
	path: string,
	body?: unknown,
): Promise<Response> {
	const response = await fetch(`/api${path}`, {
		method,
		...(body === undefined
			? {}
			: { body: serializeBody(body), headers: { "Content-Type": "application/json" } }),
	});

	if (!response.ok) {
		const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
		throw new Error(errorBody?.message ?? `Request failed: ${method} ${path} (${response.status})`);
	}

	return (response.status === 204 ? undefined : await response.json()) as Response;
}

export const apiClient = {
	get<Response>(path: string): Promise<Response> {
		return request<Response>("GET", path);
	},

	patch<Response>(path: string, body: unknown): Promise<Response> {
		return request<Response>("PATCH", path, body);
	},

	post<Response>(path: string, body?: unknown): Promise<Response> {
		return request<Response>("POST", path, body);
	},

	put<Response>(path: string, body: unknown): Promise<Response> {
		return request<Response>("PUT", path, body);
	},
};

// --- UTILS ---

// NOTE: A string body is sent as it is, because it's already JSON (e.g. an exported scene file)
function serializeBody(body: unknown): string {
	return typeof body === "string" ? body : JSON.stringify(body);
}
