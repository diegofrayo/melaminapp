"use client";

import { EditorCanvas } from "~/features/editor-3d";
import { EditorPanel } from "~/features/editor-panel";

import AccountControls from "./components/account-controls";
import ProjectControls from "./components/project-controls";
import { useSceneAutosave } from "./hooks/use-scene-autosave";
import { clearCurrentProject, useCurrentProjectStore } from "./stores/current-project-store";

function EditorPage(): React.ReactElement {
	// --- HOOKS ---
	useSceneAutosave();
	const projectName = useCurrentProjectStore((state) => state.project?.name);

	// --- HANDLERS ---
	// NOTE: A new scene is not linked to the open project, so saving it creates a new project
	function handleNewScene(): void {
		clearCurrentProject();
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
				accountControls={<AccountControls />}
				{...(projectName === undefined ? {} : { exportFileName: projectName })}
				projectControls={<ProjectControls />}
				onNewScene={handleNewScene}
			/>
		</main>
	);
}

export default EditorPage;
