import { NextResponse, type NextRequest } from "next/server";

import { createSupabaseServerClient, getWebsiteURL } from "~/features/server/supabase.server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Emails a magic link to sign in (or sign up, the first time). The link points to the callback route.
// NOTE: Supabase only redirects to the URLs in its 'Redirect URLs' allowlist, otherwise it uses its 'Site URL'
export async function POST(request: NextRequest): Promise<NextResponse> {
	const email = parseEmail(await request.json().catch(() => null));

	if (email === null) {
		return NextResponse.json({ message: "Invalid email" }, { status: 400 });
	}

	const supabase = await createSupabaseServerClient();
	const { error } = await supabase.auth.signInWithOtp({
		email,
		options: { emailRedirectTo: getWebsiteURL("/api/auth/callback").toString() },
	});

	if (error) {
		console.error("Magic link not sent:", error.message);
		return NextResponse.json({ message: error.message }, { status: error.status ?? 500 });
	}

	return new NextResponse(null, { status: 204 });
}

// --- UTILS ---

function parseEmail(body: unknown): string | null {
	if (typeof body !== "object" || body === null || !("email" in body)) return null;
	if (typeof body.email !== "string") return null;

	const email = body.email.trim().toLowerCase();

	return EMAIL_REGEX.test(email) ? email : null;
}
