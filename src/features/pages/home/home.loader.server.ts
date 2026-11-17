import type { CloudProject } from "~/features/data-client";
import { isAdminEmail } from "~/features/server/admin.server";
import { callBackend } from "~/features/server/backend.client";
import type { ProjectDetails } from "~/features/server/projects/projects.types";
import { createSupabaseServerClient, getAccessToken } from "~/features/server/supabase.server";

type LoadHomePageReturn = {
	// The admin also gets the link to the templates ("/templates")
	isAdmin: boolean;
	projects: CloudProject[];
};

// Projects of the signed-in user. Returns `null` when nobody is signed in.
export async function loadHomePage(): Promise<LoadHomePageReturn | null> {
	const supabase = await createSupabaseServerClient();
	const { data } = await supabase.auth.getUser();

	if (data.user === null) return null;

	const { data: projects } = await callBackend<ProjectDetails[]>({
		accessToken: await getAccessToken(supabase),
		method: "GET",
		path: "/projects",
	});

	return { isAdmin: isAdminEmail(data.user.email), projects };
}
