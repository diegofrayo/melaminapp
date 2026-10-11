import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "~/features/server/supabase.server";

export async function POST(): Promise<NextResponse> {
	const supabase = await createSupabaseServerClient();
	const { error } = await supabase.auth.signOut();

	if (error) {
		return NextResponse.json({ message: error.message }, { status: error.status ?? 500 });
	}

	return new NextResponse(null, { status: 204 });
}
