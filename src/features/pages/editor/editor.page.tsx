"use client";

import { EditorCanvas } from "~/features/editor-3d";
import { EditorPanel } from "~/features/editor-panel";

import AccountControls from "./components/account-controls";
import ProjectControls from "./components/project-controls";
import type { EditorPageProject } from "./editor.types";
import { useSceneAutosave } from "./hooks/use-scene-autosave";
import { useCurrentProjectStore } from "./stores/current-project-store";

type EditorPageProps = {
	// Required props
	// NOTE: Id of the editor URL (`/project/<projectId>`), the project may not be saved yet
	projectId: string;
	savedProject: EditorPageProject | null;
};

function EditorPage({ projectId, savedProject }: EditorPageProps): React.ReactElement {
	// --- HOOKS ---
	useSceneAutosave({ projectId, savedProject });
	const projectName = useCurrentProjectStore((state) => state.project?.name);

	// --- HANDLERS ---
	// NOTE: A new scene gets its own URL, so it's never saved over the current project
	function handleNewScene(): void {
		window.location.assign("/project/new");
	}

	return (
		<main className="grid h-dvh grid-cols-[1fr_320px] overflow-hidden">
			<section
				aria-label="3D editor"
				className="relative min-w-0"
			>
				<EditorCanvas />
			</section>
			<EditorPanel
				{...(projectName === undefined ? {} : { exportFileName: projectName })}
				accountControls={<AccountControls />}
				projectControls={<ProjectControls projectId={projectId} />}
				onNewScene={handleNewScene}
			/>
		</main>
	);
}

export default EditorPage;
