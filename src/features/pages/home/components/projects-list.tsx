import { useIntlayer } from "next-intlayer";

import { InlineText, Link } from "~/components/primitive";
import type { CloudProject } from "~/features/data-client";

import ProjectActions from "./project-actions";

type ProjectsListProps = {
	// Required props
	projects: CloudProject[];

	// Event handlers
	onArchive: (projectId: CloudProject["id"]) => void;
	onArchiveError: () => void;
	onDuplicate: (copy: CloudProject) => void;
	onDuplicateError: () => void;
	onRename: (project: CloudProject) => void;
};

function ProjectsList({
	projects,
	onArchive,
	onArchiveError,
	onDuplicate,
	onDuplicateError,
	onRename,
}: ProjectsListProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("home-page");

	return (
		<ul className="flex flex-col divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 bg-white">
			{projects.map((project) => (
				<li
					key={project.id}
					className="flex items-center gap-2 pr-2 transition-colors hover:bg-neutral-50"
				>
					<Link
						className="flex min-w-0 flex-1 flex-col gap-0.5 px-4 py-3 focus-visible:outline-2 focus-visible:outline-sky-500"
						href={getEditorURL(project.id)}
					>
						<InlineText className="truncate font-medium">{project.name}</InlineText>
						<InlineText className="text-xs text-neutral-500">
							{content.updatedAt} {formatDate(project.updatedAt)}
						</InlineText>
					</Link>
					<ProjectActions
						project={project}
						onArchive={onArchive}
						onArchiveError={onArchiveError}
						onDuplicate={onDuplicate}
						onDuplicateError={onDuplicateError}
						onRename={onRename}
					/>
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
