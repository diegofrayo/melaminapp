import { useIntlayer } from "next-intlayer";

import { Icon, Link, Tooltip } from "~/components/primitive";

import { useSessionStore } from "../stores/session-store";

// Link to the signed-in user's projects (the home). Anonymous users have no projects list, so it
// renders nothing for them.
function ProjectsLink(): React.ReactElement | null {
	// --- HOOKS ---
	const content = useIntlayer("account-controls");
	const user = useSessionStore((state) => state.user);

	if (user === null) return null;

	return (
		<Tooltip content={content.projects.value}>
			<Link
				aria-label={content.projects.value}
				className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
				href="/"
			>
				<Icon name="FOLDER" />
			</Link>
		</Tooltip>
	);
}

export default ProjectsLink;
