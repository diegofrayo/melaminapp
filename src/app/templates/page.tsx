import type { Metadata } from "next";
import { getLocale } from "next-intlayer/server";
import { notFound } from "next/navigation";

import TemplatesPage, { getTemplatesPageMetadata, loadTemplatesPage } from "~/features/pages/templates";

export async function generateMetadata(): Promise<Metadata> {
	return getTemplatesPageMetadata(await getLocale());
}

// The templates of the "Plantillas" library. Only the admin can open it, anybody else gets a 404.
export default async function TemplatesRoute(): Promise<React.ReactElement> {
	const data = await loadTemplatesPage();

	if (data === null) notFound();

	return <TemplatesPage templates={data.templates} />;
}
