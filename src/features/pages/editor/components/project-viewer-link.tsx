import { useIntlayer } from "next-intlayer";

import { Icon, Link, Tooltip } from "~/components/primitive";

import { useCurrentProjectStore } from "../stores/current-project-store";
import { useSessionStore } from "../stores/session-store";

// Opens the project's read-only viewer (`/viewer/<id>`) in a new tab. The viewer shows the scene saved
// in the cloud, so it's only rendered for a signed-in user's saved project (a new one would be a 404).
function ProjectViewerLink(): React.ReactElement | null {
	// --- HOOKS ---
	const content = useIntlayer("project-viewer-link");
	const user = useSessionStore((state) => state.user);
	const project = useCurrentProjectStore((state) => state.project);

	if (user === null || project === null) return null;

	return (
		<Tooltip content={content.title.value}>
			<Link
				aria-label={content.title.value}
				className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
				href={`/viewer/${project.id}`}
				rel="noopener"
				target="_blank"
			>
				<Icon name="EYE" />
			</Link>
		</Tooltip>
	);
}

export default ProjectViewerLink;
