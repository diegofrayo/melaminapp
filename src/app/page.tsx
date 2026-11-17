import type { Metadata } from "next";
import { getLocale } from "next-intlayer/server";
import { redirect } from "next/navigation";

import HomePage, { getHomePageMetadata, loadHomePage } from "~/features/pages/home";

export async function generateMetadata(): Promise<Metadata> {
	return getHomePageMetadata(await getLocale());
}

// Projects of the signed-in user. Anonymous users go straight to a new project in the editor.
export default async function HomeRoute(): Promise<React.ReactElement> {
	const data = await loadHomePage();

	if (data === null) redirect(`/project/${crypto.randomUUID()}`);

	return (
		<HomePage
			isAdmin={data.isAdmin}
			projects={data.projects}
		/>
	);
}
