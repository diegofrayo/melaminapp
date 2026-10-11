import { NextResponse, type NextRequest } from "next/server";

import { isAppPath } from "~/features/server/api-route.utils";
import { createSupabaseServerClient, getWebsiteURL } from "~/features/server/supabase.server";

// Target of the magic link. Exchanges its code for a session (stored in cookies) and goes to the page
// where the user signed in (the `next` param), or to the home.
export async function GET(request: NextRequest): Promise<NextResponse> {
	const code = request.nextUrl.searchParams.get("code");

	if (code === null) {
		console.error("Magic link without code:", request.nextUrl.searchParams.get("error_description"));
	} else {
		const supabase = await createSupabaseServerClient();
		const { error } = await supabase.auth.exchangeCodeForSession(code);

		// NOTE: Usually the link is expired, or it was opened in a browser without the PKCE code verifier
		if (error) console.error("Magic link code not exchanged:", error.message);
	}

	const nextPath = request.nextUrl.searchParams.get("next");

	return NextResponse.redirect(getWebsiteURL(isAppPath(nextPath) ? nextPath : "/"));
}
