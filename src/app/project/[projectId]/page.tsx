import type { Metadata } from "next";
import { notFound } from "next/navigation";

import EditorPage, { getEditorPageMetadata, loadEditorPage } from "~/features/pages/editor";
import { isProjectId } from "~/features/server/projects/projects.validators";

type ProjectRouteProps = {
	params: Promise<{ projectId: string }>;
};

// NOTE: New and anonymous projects have no name yet, so they keep the default title
export async function generateMetadata({ params }: ProjectRouteProps): Promise<Metadata> {
	const { projectId } = await params;

	if (!isProjectId(projectId)) return {};

	const { project } = await loadEditorPage(projectId);

	return project === null ? {} : getEditorPageMetadata(project.name);
}

export default async function ProjectRoute({ params }: ProjectRouteProps): Promise<React.ReactElement> {
	const { projectId } = await params;

	if (!isProjectId(projectId)) notFound();

	const { isSignedIn, project } = await loadEditorPage(projectId);

	// NOTE: The key resets the editor page state when going from one project to another
	return (
		<EditorPage
			key={projectId}
			isSignedIn={isSignedIn}
			projectId={projectId}
			savedProject={project}
		/>
	);
}
