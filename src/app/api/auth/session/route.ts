import { NextResponse } from "next/server";

import { isAdminEmail } from "~/features/server/admin.server";
import { createSupabaseServerClient } from "~/features/server/supabase.server";

// The signed-in user, or `null`. It also refreshes the session cookies when the access token expired.
export async function GET(): Promise<NextResponse> {
	const supabase = await createSupabaseServerClient();
	const { data } = await supabase.auth.getUser();
	const user =
		data.user === null
			? null
			: { id: data.user.id, email: data.user.email ?? "", isAdmin: isAdminEmail(data.user.email) };

	return NextResponse.json({ user });
}
