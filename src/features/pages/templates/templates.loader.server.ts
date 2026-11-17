import type { Template } from "~/features/data-client";
import { isAdminSession } from "~/features/server/admin.server";
import { callBackend } from "~/features/server/backend.client";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

type LoadTemplatesPageReturn = {
	templates: Template[];
};

// The templates, in their order. Returns `null` when the user isn't the admin (or nobody is signed in)
export async function loadTemplatesPage(): Promise<LoadTemplatesPageReturn | null> {
	const supabase = await createSupabaseServerClient();

	if (!(await isAdminSession(supabase))) return null;

	const { data: templates } = await callBackend<Template[]>({
		accessToken: await getAccessToken(supabase),
		method: "GET",
		path: "/templates",
	});

	return { templates };
}
