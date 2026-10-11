import { NextResponse, type NextRequest } from "next/server";

import { isAppPath, isRecord } from "~/features/server/api-route.utils";
import { createSupabaseServerClient, getWebsiteURL } from "~/features/server/supabase.server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Emails a magic link to sign in (or sign up, the first time). Body: `{ email, redirectPath? }`
// The link points to the callback route, which signs the user in and goes to `redirectPath` (or the home).
// NOTE: Supabase only redirects to the URLs in its 'Redirect URLs' allowlist, otherwise it uses its 'Site URL'
export async function POST(request: NextRequest): Promise<NextResponse> {
	const body: unknown = await request.json().catch(() => null);
	const email = parseEmail(body);

	if (email === null) {
		return NextResponse.json({ message: "Invalid email" }, { status: 400 });
	}

	const callbackURL = getWebsiteURL("/api/auth/callback");
	const redirectPath = isRecord(body) ? body["redirectPath"] : undefined;

	if (isAppPath(redirectPath)) {
		callbackURL.searchParams.set("next", redirectPath);
	}

	const supabase = await createSupabaseServerClient();
	const { error } = await supabase.auth.signInWithOtp({
		email,
		options: { emailRedirectTo: callbackURL.toString() },
	});

	if (error) {
		console.error("Magic link not sent:", error.message);
		return NextResponse.json({ message: error.message }, { status: error.status ?? 500 });
	}

	return new NextResponse(null, { status: 204 });
}

// --- UTILS ---

function parseEmail(body: unknown): string | null {
	if (!isRecord(body) || typeof body["email"] !== "string") return null;

	const email = body["email"].trim().toLowerCase();

	return EMAIL_REGEX.test(email) ? email : null;
}
