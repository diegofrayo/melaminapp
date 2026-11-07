"use client";

import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Icon, Link, Paragraph, Title } from "~/components/primitive";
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

	// --- STATES & REFS ---
	// NOTE: Renamed, duplicated and archived projects are updated here, so the list doesn't need to be loaded again
	const [currentProjects, setCurrentProjects] = useState(projects);
	const [errorMessage, setErrorMessage] = useState("");

	// --- HANDLERS ---
	function handleProjectRename(renamedProject: CloudProject): void {
		setCurrentProjects((prevProjects) =>
			prevProjects.map((project) => (project.id === renamedProject.id ? renamedProject : project)),
		);
		setErrorMessage("");
	}

	function handleProjectArchive(projectId: CloudProject["id"]): void {
		setCurrentProjects((prevProjects) => prevProjects.filter((project) => project.id !== projectId));
		setErrorMessage("");
	}

	function handleProjectArchiveError(): void {
		setErrorMessage(content.archiveError.value);
	}

	// The copy is the most recently updated project, so it goes first, like the list of the loader
	function handleProjectDuplicate(copy: CloudProject): void {
		setCurrentProjects((prevProjects) => [copy, ...prevProjects]);
		setErrorMessage("");
	}

	function handleProjectDuplicateError(): void {
		setErrorMessage(content.duplicateError.value);
	}

	return (
		<main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-4 py-8">
			<header className="flex items-center justify-between gap-4">
				<Title
					as="h1"
					className="text-2xl"
				>
					{content.title}
				</Title>
				<Link
					className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-neutral-900 px-3 text-sm font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
					href="/project/new"
					prefetch={false}
				>
					<Icon name="PLUS" />
					{content.newProject}
				</Link>
			</header>

			<Box className="flex flex-col gap-2">
				{errorMessage !== "" && <Paragraph className="text-sm text-red-600">{errorMessage}</Paragraph>}
				{currentProjects.length === 0 && (
					<Paragraph className="text-sm text-neutral-500">{content.empty}</Paragraph>
				)}
				{currentProjects.length > 0 && (
					<ProjectsList
						projects={currentProjects}
						onArchive={handleProjectArchive}
						onArchiveError={handleProjectArchiveError}
						onDuplicate={handleProjectDuplicate}
						onDuplicateError={handleProjectDuplicateError}
						onRename={handleProjectRename}
					/>
				)}
			</Box>
		</main>
	);
}

export default HomePage;
