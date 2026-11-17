"use client";

import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon, Link, Paragraph, Title } from "~/components/primitive";
import dataClient, { type Template } from "~/features/data-client";
import { useIsEditorSupported } from "~/features/pages/editor/hooks/use-is-editor-supported";

import TemplateNameModal from "./components/template-name-modal";
import TemplatesList from "./components/templates-list";
import TemplatesUnsupportedScreen from "./components/templates-unsupported-screen";

type TemplatesPageProps = {
	// Required props
	templates: Template[];
};

// The templates of the "Plantillas" library, only for the admin and only on desktop (a message on windows
// narrower than 1024px). Nothing is rendered until the width is known, so neither of them flashes.
function TemplatesPage({ templates }: TemplatesPageProps): React.ReactElement | null {
	// --- HOOKS ---
	const isDesktop = useIsEditorSupported();

	if (isDesktop === null) return null;

	if (!isDesktop) return <TemplatesUnsupportedScreen />;

	return <TemplatesManager templates={templates} />;
}

export default TemplatesPage;

// --- COMPONENTS ---

// => TemplatesManager <=

// Create, rename, archive and reorder the templates. Each one opens its editor ("/templates/<id>").
function TemplatesManager({ templates }: TemplatesPageProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("templates-page");

	// --- STATES & REFS ---
	// NOTE: Renamed, archived and reordered templates are updated here, so the list doesn't need to be loaded again
	const [currentTemplates, setCurrentTemplates] = useState(templates);
	const [errorMessage, setErrorMessage] = useState("");
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

	// --- HANDLERS ---
	function handleNewTemplateClick(): void {
		setIsCreateModalOpen(true);
	}

	function handleCreateModalClose(): void {
		setIsCreateModalOpen(false);
	}

	// NOTE: The new template opens in its editor right away
	async function handleCreateSubmit(name: string): Promise<void> {
		const template = await dataClient.templates.create({ name });

		window.location.assign(`/templates/${template.id}`);
	}

	function handleTemplateRename(renamedTemplate: Template): void {
		setCurrentTemplates((prevTemplates) =>
			prevTemplates.map((template) => (template.id === renamedTemplate.id ? renamedTemplate : template)),
		);
		setErrorMessage("");
	}

	function handleTemplateArchive(templateId: Template["id"]): void {
		setCurrentTemplates((prevTemplates) =>
			prevTemplates.filter((template) => template.id !== templateId),
		);
		setErrorMessage("");
	}

	function handleTemplateArchiveError(): void {
		setErrorMessage(content.archiveError.value);
	}

	// NOTE: The new order shows up right away, and goes back to the previous one if it can't be saved
	function handleTemplatesReorder(reorderedTemplates: Template[]): void {
		const previousTemplates = currentTemplates;

		setCurrentTemplates(reorderedTemplates);
		setErrorMessage("");
		dataClient.templates
			.reorder({ ids: reorderedTemplates.map(({ id }) => id) })
			.then(setCurrentTemplates)
			.catch(() => {
				setCurrentTemplates(previousTemplates);
				setErrorMessage(content.reorderError.value);
			});
	}

	return (
		<main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-4 py-8">
			<header className="flex flex-col gap-2">
				<Link
					className="inline-flex w-fit items-center gap-1 text-sm text-neutral-600 hover:text-neutral-900"
					href="/"
				>
					<Icon name="ARROW_LEFT" />
					{content.projects}
				</Link>
				<Box className="flex items-center justify-between gap-4">
					<Title
						as="h1"
						className="text-2xl"
					>
						{content.title}
					</Title>
					<Button
						variant="PRIMARY"
						onClick={handleNewTemplateClick}
					>
						<Icon name="PLUS" />
						{content.newTemplate}
					</Button>
				</Box>
				<Paragraph className="text-sm text-neutral-500">{content.description}</Paragraph>
			</header>

			<Box className="flex flex-col gap-2">
				{errorMessage !== "" && <Paragraph className="text-sm text-red-600">{errorMessage}</Paragraph>}
				{currentTemplates.length === 0 && (
					<Paragraph className="text-sm text-neutral-500">{content.empty}</Paragraph>
				)}
				{currentTemplates.length > 0 && (
					<TemplatesList
						templates={currentTemplates}
						onArchive={handleTemplateArchive}
						onArchiveError={handleTemplateArchiveError}
						onRename={handleTemplateRename}
						onReorder={handleTemplatesReorder}
					/>
				)}
			</Box>

			<TemplateNameModal
				errorMessage={content.nameModal.createError.value}
				initialName=""
				submitLabel={content.nameModal.create.value}
				title={content.nameModal.createTitle.value}
				visible={isCreateModalOpen}
				onClose={handleCreateModalClose}
				onSubmit={handleCreateSubmit}
			/>
		</main>
	);
}
