import { cache } from "react";

import { ApiError } from "~/features/server/api-route.utils";
import { callBackend } from "~/features/server/backend.client";

import type { ViewerPageProject } from "./viewer.types";

// Returns `null` when the project doesn't exist or is archived. No token: anyone with the URL can view it.
// NOTE: It's cached per request, because both the page and its metadata need the project
export const loadViewerPage = cache(async function loadViewerPage(
	projectId: string,
): Promise<ViewerPageProject | null> {
	try {
		const { data } = await callBackend<ViewerPageProject>({
			method: "GET",
			path: `/public/projects/${projectId}`,
		});

		return data;
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) return null;
		throw error;
	}
});
