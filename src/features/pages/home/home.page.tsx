"use client";

import { useIntlayer } from "next-intlayer";

import { Box, Icon, Link, Text, Title } from "~/components/primitive";
import type { CloudProject } from "~/features/data-client";

import ProjectsList from "./components/projects-list";

type HomePageProps = {
	// Required props
	projects: CloudProject[];
};

// Projects of the signed-in user. Each one opens the editor.
function HomePage({ projects }: HomePageProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("home-page");

	return (
		<main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-4 py-8">
			<header className="flex items-center justify-between gap-4">
				<Title className="text-2xl font-semibold">{content.title}</Title>
				<Link
					className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-neutral-900 px-3 text-sm font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
					href="/project/new"
					prefetch={false}
				>
					<Icon icon="PLUS" />
					{content.newProject}
				</Link>
			</header>

			<Box>
				{projects.length === 0 && <Text className="text-sm text-neutral-500">{content.empty}</Text>}
				{projects.length > 0 && <ProjectsList projects={projects} />}
			</Box>
		</main>
	);
}

export default HomePage;
