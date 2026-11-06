"use client";

import { useEffect } from "react";

import { editorCommands, parseSceneDocument, ViewerCanvas } from "~/features/editor-3d";

import type { ViewerPageProject } from "./viewer.types";

type ViewerPageProps = {
	// Required props
	project: ViewerPageProject;
};

// Public read-only view of the scene saved in the cloud, meant for phones
// NOTE: Unlike the editor page, it doesn't read the local draft nor subscribe any autosave, so it can't
//       change the draft or the cloud project
function ViewerPage({ project }: ViewerPageProps): React.ReactElement {
	// --- EFFECTS ---
	useEffect(
		function restoreSavedScene() {
			editorCommands.restoreScene(parseSceneDocument(project));
		},
		[project],
	);

	return (
		<main className="h-dvh overflow-hidden">
			<ViewerCanvas />
		</main>
	);
}

export default ViewerPage;
