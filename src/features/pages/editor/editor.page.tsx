"use client";

import { useEffect, useState } from "react";

import { Box } from "~/components/primitive";
import { EditorCanvas } from "~/features/editor-3d";
import { EditorPanel } from "~/features/editor-panel";
import { EditorBottomToolbar, EditorToolbar } from "~/features/editor-toolbar";

import AccountControls from "./components/account-controls";
import EditorUnsupportedScreen from "./components/editor-unsupported-screen";
import ProjectControls from "./components/project-controls";
import ProjectViewerLink from "./components/project-viewer-link";
import ProjectsLink from "./components/projects-link";
import SceneConflictModal from "./components/scene-conflict-modal";
import SyncProjectButton from "./components/sync-project-button";
import { getEditorPageMetadata } from "./editor.metadata";
import type { EditorPageProject } from "./editor.types";
import { useIsEditorSupported } from "./hooks/use-is-editor-supported";
import { useSceneAutosave } from "./hooks/use-scene-autosave";
import { useCurrentProjectStore } from "./stores/current-project-store";

type EditorPageProps = {
	// Required props
	isSignedIn: boolean;
	// NOTE: Id of the editor URL (`/project/<projectId>`), the project may not be saved yet
	projectId: string;
	savedProject: EditorPageProject | null;
};

type ErrorSource = "project" | "sync";

type PageError = {
	message: string;
	source: ErrorSource | null;
};

const NO_ERROR: PageError = { message: "", source: null };

// Editor of the URL's project, or a message on windows too narrow for it. Nothing is rendered until the
// width is known, so neither of them flashes.
function EditorPage({ isSignedIn, projectId, savedProject }: EditorPageProps): React.ReactElement {
	// --- HOOKS ---
	const isEditorSupported = useIsEditorSupported();

	// --- STATES & REFS ---
	const [wasEditorOpened, setWasEditorOpened] = useState(false);

	// --- COMPUTED STATES ---
	// NOTE: Phones never mount the editor. Once opened it's only hidden, because mounting it again would
	//       restore the scene from `savedProject`, which is older than the changes saved since then.
	if (isEditorSupported === true && !wasEditorOpened) setWasEditorOpened(true);

	// --- STYLES ---
	const styles = editorPageStyles({ isEditorVisible: isEditorSupported === true });

	return (
		<>
			{wasEditorOpened && (
				<Box className={styles.editor}>
					<EditorWorkspace
						isHidden={isEditorSupported !== true}
						isSignedIn={isSignedIn}
						projectId={projectId}
						savedProject={savedProject}
					/>
				</Box>
			)}
			{isEditorSupported === false && (
				<EditorUnsupportedScreen
					isSignedIn={isSignedIn}
					savedProjectId={savedProject?.id ?? null}
				/>
			)}
		</>
	);
}

// --- STYLES ---

const editorPageStyles = ({ isEditorVisible }: { isEditorVisible: boolean }) =>
	({
		editor: isEditorVisible ? "contents" : "hidden",
	}) as const;

export default EditorPage;

// --- COMPONENTS ---

// => EditorWorkspace <=

type EditorWorkspaceProps = EditorPageProps & {
	// Required props
	// NOTE: The keyboard shortcuts are turned off while it's hidden
	isHidden: boolean;
};

function EditorWorkspace({
	isHidden,
	isSignedIn,
	projectId,
	savedProject,
}: EditorWorkspaceProps): React.ReactElement {
	// --- HOOKS ---
	const { sceneConflict, keepSceneVersion } = useSceneAutosave({ isSignedIn, projectId, savedProject });
	const projectName = useCurrentProjectStore((state) => state.project?.name);

	// --- STATES & REFS ---
	// NOTE: The toolbar shows one error at a time: the latest one reported by the save/rename or the sync
	const [pageError, setPageError] = useState<PageError>(NO_ERROR);

	// --- EFFECTS ---
	// NOTE: The route sets the title of a saved project; this keeps it up to date after the first save
	//       and after a rename
	useEffect(
		function syncDocumentTitle() {
			if (projectName === undefined) return;

			document.title = getEditorPageMetadata(projectName).title;
		},
		[projectName],
	);

	// --- HANDLERS ---
	// NOTE: A new scene of a signed-in user gets its own URL, so it's never saved over the current
	//       project. Anonymous users have a single draft, so the editor just clears their scene.
	function handleNewScene(): void {
		window.location.assign("/project/new");
	}

	function handleProjectErrorMessageChange(message: string): void {
		setPageError((currentError) => getNextPageError({ currentError, message, source: "project" }));
	}

	function handleSyncErrorMessageChange(message: string): void {
		setPageError((currentError) => getNextPageError({ currentError, message, source: "sync" }));
	}

	return (
		<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">
			<EditorToolbar
				{...(projectName === undefined ? {} : { exportFileName: projectName })}
				accountControls={<AccountControls />}
				actions={
					<>
						<ProjectViewerLink />
						<SyncProjectButton onErrorMessageChange={handleSyncErrorMessageChange} />
					</>
				}
				errorMessage={pageError.message}
				projectControls={
					<ProjectControls
						areShortcutsEnabled={!isHidden}
						projectId={projectId}
						onErrorMessageChange={handleProjectErrorMessageChange}
					/>
				}
				projectsLink={<ProjectsLink />}
				{...(isSignedIn ? { onNewScene: handleNewScene } : {})}
			/>
			<div className="grid min-h-0 grid-cols-[1fr_auto] grid-rows-[minmax(0,1fr)]">
				<section
					aria-label="3D editor"
					className="relative grid min-w-0 grid-rows-[minmax(0,1fr)_auto]"
				>
					<EditorCanvas areShortcutsEnabled={!isHidden} />
					<EditorBottomToolbar {...(projectName === undefined ? {} : { exportFileName: projectName })} />
				</section>
				<EditorPanel />
			</div>
			{sceneConflict !== null && (
				<SceneConflictModal
					conflict={sceneConflict}
					onKeepVersion={keepSceneVersion}
				/>
			)}
		</main>
	);
}

// --- UTILS ---

type GetNextPageErrorParams = {
	currentError: PageError;
	message: string;
	source: ErrorSource;
};

// NOTE: An empty message (a success) only clears the error reported by the same control, so e.g. a
//       successful cloud autosave doesn't hide a sync error
function getNextPageError({ currentError, message, source }: GetNextPageErrorParams): PageError {
	if (message !== "") return { message, source };

	return currentError.source === source ? NO_ERROR : currentError;
}
