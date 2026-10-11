import { NextResponse, type NextRequest } from "next/server";

import { createSupabaseServerClient, getWebsiteURL } from "~/features/server/supabase.server";

// Target of the magic link. Exchanges its code for a session (stored in cookies) and goes back to the editor.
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

	return NextResponse.redirect(getWebsiteURL("/"));
}
