// Calls the app's own API routes (`/api/*`). Throws with the message of the error response.
async function request<Response>(
	method: "GET" | "POST",
	path: string,
	body?: unknown,
): Promise<Response> {
	const response = await fetch(`/api${path}`, {
		method,
		...(body === undefined
			? {}
			: { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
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

	post<Response>(path: string, body?: unknown): Promise<Response> {
		return request<Response>("POST", path, body);
	},
};
