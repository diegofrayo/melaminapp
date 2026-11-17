import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ViewerPage, { getViewerPageMetadata, loadViewerPage } from "~/features/pages/viewer";
import { isProjectId } from "~/features/server/projects/projects.validators";

type ViewerRouteProps = {
	params: Promise<{ projectId: string }>;
};

export async function generateMetadata({ params }: ViewerRouteProps): Promise<Metadata> {
	const { projectId } = await params;
	const project = isProjectId(projectId) ? await loadViewerPage(projectId) : null;

	return project === null ? {} : getViewerPageMetadata(project.name);
}

export default async function ViewerRoute({ params }: ViewerRouteProps): Promise<React.ReactElement> {
	const { projectId } = await params;

	if (!isProjectId(projectId)) notFound();

	const project = await loadViewerPage(projectId);

	if (project === null) notFound();

	return (
		<ViewerPage
			project={project}
			projectId={projectId}
		/>
	);
}
