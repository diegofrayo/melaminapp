import type { SupabaseClient } from "@supabase/supabase-js";

import { EnvVars } from "~/constants";

// The admin manages the templates ("/templates"). Nobody is the admin when `ADMIN_EMAIL` isn't set.
// NOTE: The backend checks it again (`MELAMINAPP_ADMIN_EMAIL`), this only hides the pages and the link
export function isAdminEmail(email: string | undefined): boolean {
	const adminEmail = EnvVars.ADMIN_EMAIL as string | undefined;

	if (adminEmail === undefined || adminEmail === "" || email === undefined) return false;

	return email.toLowerCase() === adminEmail.toLowerCase();
}

// `true` when the signed-in user of the request is the admin
export async function isAdminSession(supabase: SupabaseClient): Promise<boolean> {
	const { data } = await supabase.auth.getUser();

	return data.user !== null && isAdminEmail(data.user.email);
}
