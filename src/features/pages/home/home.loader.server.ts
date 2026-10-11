import type { CloudProject } from "~/features/data-client";
import ProjectsService from "~/features/server/projects/projects.service";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

type LoadHomePageReturn = {
	projects: CloudProject[];
};

// Projects of the signed-in user. Returns `null` when nobody is signed in.
export async function loadHomePage(): Promise<LoadHomePageReturn | null> {
	const supabase = await createSupabaseServerClient();
	const { data } = await supabase.auth.getUser();

	if (data.user === null) return null;

	return { projects: await ProjectsService.findAll({ supabase }) };
}
