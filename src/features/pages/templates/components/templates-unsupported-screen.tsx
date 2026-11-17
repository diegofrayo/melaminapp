import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Icon, Link, Paragraph, Title } from "~/components/primitive";

// Shown instead of the templates pages on windows narrower than the smallest supported viewport
// (1024px): they're desktop only, like the editor
function TemplatesUnsupportedScreen(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("templates-page");

	return (
		<main className={templatesUnsupportedScreenStyles.screen}>
			<Title
				as="h1"
				className="text-xl"
			>
				{content.unsupportedScreen.title}
			</Title>
			<Paragraph className={templatesUnsupportedScreenStyles.description}>
				{content.unsupportedScreen.description}
			</Paragraph>
			<Link
				className={templatesUnsupportedScreenStyles.projectsLink}
				href="/"
			>
				<Icon name="FOLDER" />
				{content.unsupportedScreen.projectsLink}
			</Link>
		</main>
	);
}

// --- STYLES ---

const templatesUnsupportedScreenStyles = {
	screen: cn("flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center"),
	description: cn("max-w-sm text-sm text-neutral-600"),
	projectsLink: cn(
		"mt-6 inline-flex h-9 w-48 items-center justify-center gap-2 rounded-md border border-neutral-300 px-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100",
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
	),
};

export default TemplatesUnsupportedScreen;
