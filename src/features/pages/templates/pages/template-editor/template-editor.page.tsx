"use client";

import { useState } from "react";

import { Box } from "~/components/primitive";
import { EditorCanvas } from "~/features/editor-3d";
import { EditorPanel } from "~/features/editor-panel";
import { EditorBottomToolbar, EditorToolbar } from "~/features/editor-toolbar";
import AccountControls from "~/features/pages/editor/components/account-controls";
import { useIsEditorSupported } from "~/features/pages/editor/hooks/use-is-editor-supported";

import TemplatesUnsupportedScreen from "../../components/templates-unsupported-screen";
import TemplateBackLink from "./components/template-back-link";
import TemplateControls from "./components/template-controls";
import { useLeaveConfirmation } from "./hooks/use-leave-confirmation";
import { useTemplateScene } from "./hooks/use-template-scene";
import type { TemplateEditorPageTemplate } from "./template-editor.types";

type TemplateEditorPageProps = {
	// Required props
	template: TemplateEditorPageTemplate;
};

// Editor of the URL's template, or a message on windows narrower than 1024px (desktop only). Nothing is
// rendered until the width is known, so neither of them flashes.
function TemplateEditorPage({ template }: TemplateEditorPageProps): React.ReactElement {
	// --- HOOKS ---
	const isDesktop = useIsEditorSupported();

	// --- STATES & REFS ---
	const [wasEditorOpened, setWasEditorOpened] = useState(false);

	// --- COMPUTED STATES ---
	// NOTE: Phones never mount the editor. Once opened it's only hidden, so a resize doesn't lose the
	//       unsaved changes (mounting it again would restore the scene of the page load)
	if (isDesktop === true && !wasEditorOpened) setWasEditorOpened(true);

	// --- STYLES ---
	const styles = templateEditorPageStyles({ isEditorVisible: isDesktop === true });

	return (
		<>
			{wasEditorOpened && (
				<Box className={styles.editor}>
					<TemplateEditorWorkspace
						isHidden={isDesktop !== true}
						template={template}
					/>
				</Box>
			)}
			{isDesktop === false && <TemplatesUnsupportedScreen />}
		</>
	);
}

// --- STYLES ---

const templateEditorPageStyles = ({ isEditorVisible }: { isEditorVisible: boolean }) =>
	({
		editor: isEditorVisible ? "contents" : "hidden",
	}) as const;

export default TemplateEditorPage;

// --- COMPONENTS ---

// => TemplateEditorWorkspace <=

type TemplateEditorWorkspaceProps = TemplateEditorPageProps & {
	// Required props
	// NOTE: The keyboard shortcuts are turned off while it's hidden
	isHidden: boolean;
};

// The editor with a template's scene, only for the admin. Same as the editor of a project, without what
// only makes sense for a project (scene files, "Plantillas", notes, cutlist, boards). It's only saved with
// the Save button (or Ctrl/⌘ + S), and leaving with unsaved changes asks for confirmation.
function TemplateEditorWorkspace({
	isHidden,
	template,
}: TemplateEditorWorkspaceProps): React.ReactElement {
	// --- HOOKS ---
	const { hasUnsavedChanges, save } = useTemplateScene(template);

	// --- STATES & REFS ---
	// NOTE: The latest error of the save, cleared when one succeeds
	const [errorMessage, setErrorMessage] = useState("");

	// --- EFFECTS ---
	useLeaveConfirmation(hasUnsavedChanges);

	return (
		<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">
			<EditorToolbar
				accountControls={<AccountControls />}
				errorMessage={errorMessage}
				projectControls={
					<TemplateControls
						areShortcutsEnabled={!isHidden}
						hasUnsavedChanges={hasUnsavedChanges}
						name={template.name}
						onErrorMessageChange={setErrorMessage}
						onSave={save}
					/>
				}
				projectsLink={<TemplateBackLink hasUnsavedChanges={hasUnsavedChanges} />}
				variant="template"
			/>
			<div className="grid min-h-0 grid-cols-[1fr_auto] grid-rows-[minmax(0,1fr)]">
				<section
					aria-label="3D editor"
					className="relative grid min-w-0 grid-rows-[minmax(0,1fr)_auto]"
				>
					<EditorCanvas areShortcutsEnabled={!isHidden} />
					<EditorBottomToolbar variant="template" />
				</section>
				<EditorPanel />
			</div>
		</main>
	);
}
