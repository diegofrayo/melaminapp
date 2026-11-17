import { useIntlayer } from "next-intlayer";

import { Icon, Link, Tooltip } from "~/components/primitive";

type TemplateBackLinkProps = {
	// Required props
	hasUnsavedChanges: boolean;
};

const TEMPLATES_PATH = "/templates";

// Link back to the templates list. With unsaved changes it reloads the page instead of navigating in the
// app, so the browser asks for confirmation (see `useLeaveConfirmation`)
function TemplateBackLink({ hasUnsavedChanges }: TemplateBackLinkProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("template-editor-page");

	// --- HANDLERS ---
	function handleClick(event: React.MouseEvent<HTMLAnchorElement>): void {
		if (!hasUnsavedChanges) return;

		event.preventDefault();
		window.location.assign(TEMPLATES_PATH);
	}

	return (
		<Tooltip content={content.back.value}>
			<Link
				aria-label={content.back.value}
				className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
				href={TEMPLATES_PATH}
				onClick={handleClick}
			>
				<Icon name="ARROW_LEFT" />
			</Link>
		</Tooltip>
	);
}

export default TemplateBackLink;
