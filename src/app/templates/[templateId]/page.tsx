import type { Metadata } from "next";
import { getLocale } from "next-intlayer/server";
import { notFound } from "next/navigation";

import TemplateEditorPage, {
	getTemplateEditorPageMetadata,
	loadTemplateEditorPage,
} from "~/features/pages/templates/pages/template-editor";
import { isProjectId } from "~/features/server/projects/projects.validators";

type TemplateRouteProps = {
	params: Promise<{ templateId: string }>;
};

export async function generateMetadata({ params }: TemplateRouteProps): Promise<Metadata> {
	const { templateId } = await params;

	if (!isProjectId(templateId)) return {};

	const template = await loadTemplateEditorPage(templateId);

	return template === null
		? {}
		: getTemplateEditorPageMetadata({ locale: await getLocale(), templateName: template.name });
}

// The editor of a template. Only the admin can open it, anybody else gets a 404 (also for a missing or
// archived template).
export default async function TemplateRoute({
	params,
}: TemplateRouteProps): Promise<React.ReactElement> {
	const { templateId } = await params;

	// NOTE: Template ids are uuids, like the project ids
	if (!isProjectId(templateId)) notFound();

	const template = await loadTemplateEditorPage(templateId);

	if (template === null) notFound();

	// NOTE: The key resets the page state when going from one template to another
	return (
		<TemplateEditorPage
			key={templateId}
			template={template}
		/>
	);
}
