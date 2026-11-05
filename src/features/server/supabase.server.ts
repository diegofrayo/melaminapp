import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { throwError } from "@diegofrayo-pkg/utilities/errors";

import { EnvVars } from "~/constants";

import { ApiError } from "./api-route.utils";

// NOTE: Every refresh of the session sets the cookies again, so it lasts this long since the last visit
const SESSION_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export function getWebsiteURL(path: string): URL {
	return new URL(path, EnvVars.WEBSITE_URL);
}

// Supabase client for the API routes. The session lives in cookies, so it's shared with the browser
// that sent the request, and the PKCE code verifier of a magic link is stored there until it's opened.
export async function createSupabaseServerClient(): Promise<SupabaseClient> {
	const cookieStore = await cookies();

	return createServerClient(
		EnvVars.SUPABASE_URL || throwError("Invalid 'SUPABASE_URL' env var."),
		EnvVars.SUPABASE_PUBLISHABLE_KEY || throwError("Invalid 'SUPABASE_PUBLISHABLE_KEY' env var."),
		{
			cookieOptions: { maxAge: SESSION_COOKIE_MAX_AGE_SECONDS },
			cookies: {
				getAll() {
					return cookieStore.getAll();
				},
				setAll(cookiesToSet) {
					// NOTE: Server Components can't set cookies, only the API routes can. It's fine to skip it
					//       there, the session cookies are refreshed by the next call to an auth API route.
					try {
						cookiesToSet.forEach(({ name, value, options }) => {
							cookieStore.set(name, value, options);
						});
					} catch {
						// Called from a Server Component
					}
				},
			},
		},
	);
}

// Token of the session, to call the backend as the signed-in user. It also refreshes the session when the
// token expired.
// NOTE: `getSession` doesn't verify the token, the backend does it in every request.
export async function getAccessToken(supabase: SupabaseClient): Promise<string> {
	const { data } = await supabase.auth.getSession();

	if (data.session === null) {
		throw new ApiError(401, "Unauthorized");
	}

	return data.session.access_token;
}
