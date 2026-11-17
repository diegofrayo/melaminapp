import { cache } from "react";

import type { Template } from "~/features/data-client";
import { isAdminSession } from "~/features/server/admin.server";
import { ApiError } from "~/features/server/api-route.utils";
import { callBackend } from "~/features/server/backend.client";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

import type { TemplateEditorPageTemplate } from "./template-editor.types";

type TemplateWithScene = {
	template: Template;
	scene: Omit<TemplateEditorPageTemplate, "id" | "name">;
};

// The template of the editor URL. Returns `null` when the user isn't the admin, or when the template
// doesn't exist or is archived.
// NOTE: Cached per request, because both the route's metadata and its page call it
export const loadTemplateEditorPage = cache(async function loadTemplateEditorPage(
	templateId: string,
): Promise<TemplateEditorPageTemplate | null> {
	const supabase = await createSupabaseServerClient();

	if (!(await isAdminSession(supabase))) return null;

	try {
		const { data } = await callBackend<TemplateWithScene>({
			accessToken: await getAccessToken(supabase),
			method: "GET",
			path: `/templates/${templateId}`,
		});

		return { id: data.template.id, name: data.template.name, ...data.scene };
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) return null;
		throw error;
	}
});
