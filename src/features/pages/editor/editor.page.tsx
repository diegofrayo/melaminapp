"use client";

import { EditorCanvas } from "~/features/editor-3d";
import { EditorPanel } from "~/features/editor-panel";

function EditorPage(): React.ReactElement {
	return (
		<main className="grid h-dvh grid-cols-[1fr_320px] overflow-hidden">
			<section
				aria-label="3D editor"
				className="relative min-w-0"
			>
				<EditorCanvas />
			</section>
			<EditorPanel />
		</main>
	);
}

export default EditorPage;
