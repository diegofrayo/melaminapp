"use client";

import { Canvas } from "@react-three/fiber";

import { editorCommands } from "../api";
import { useEditorShortcuts } from "../shortcuts/use-editor-shortcuts";
import EditorHints from "./editor-hints";
import SceneEnvironment from "./scene-environment";
import SceneObjects from "./scene-objects";

const CAMERA_SETTINGS = { fov: 45, near: 0.01, far: 100, position: [1.6, 1.2, 2] } as const;

function EditorCanvas(): React.ReactElement {
	// --- HOOKS ---
	useEditorShortcuts();

	// --- HANDLERS ---
	function handlePointerMissed(): void {
		editorCommands.clearSelection();
	}

	return (
		<div className="relative h-full w-full">
			<Canvas
				camera={CAMERA_SETTINGS}
				shadows
				onPointerMissed={handlePointerMissed}
			>
				<SceneEnvironment />
				<SceneObjects />
			</Canvas>
			<EditorHints />
		</div>
	);
}

export default EditorCanvas;
