import { useIntlayer } from "next-intlayer";

import { InlineText, Link } from "~/components/primitive";
import type { CloudProject } from "~/features/data-client";

type ProjectsListProps = {
	// Required props
	projects: CloudProject[];
};

function ProjectsList({ projects }: ProjectsListProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("home-page");

	return (
		<ul className="flex flex-col divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
			{projects.map((project) => (
				<li key={project.id}>
					<Link
						className="flex flex-col gap-0.5 px-4 py-3 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-sky-500"
						href={getEditorURL(project.id)}
					>
						<InlineText className="font-medium">{project.name}</InlineText>
						<InlineText className="text-xs text-neutral-500">
							{content.updatedAt} {formatDate(project.updatedAt)}
						</InlineText>
					</Link>
				</li>
			))}
		</ul>
	);
}

export default ProjectsList;

// --- UTILS ---

function getEditorURL(projectId: CloudProject["id"]): string {
	return `/project/${projectId}`;
}

function formatDate(isoDate: string): string {
	return new Date(isoDate).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });
}
