"use client";

import { useEffect } from "react";
import { Canvas } from "@react-three/fiber";

import { editorCommands } from "../api";
import SceneEnvironment from "./scene-environment";
import SceneObjects from "./scene-objects";

const CAMERA_SETTINGS = { fov: 45, near: 0.01, far: 100, position: [1.6, 1.2, 2] } as const;

function EditorCanvas(): React.ReactElement {
	// --- HANDLERS ---
	function handlePointerMissed(): void {
		editorCommands.clearSelection();
	}

	// --- EFFECTS ---
	useEffect(function clearSelectionOnEscape() {
		function handleKeyDown(event: KeyboardEvent): void {
			if (event.key === "Escape") editorCommands.clearSelection();
		}

		window.addEventListener("keydown", handleKeyDown);

		return (): void => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	return (
		<Canvas
			camera={CAMERA_SETTINGS}
			onPointerMissed={handlePointerMissed}
		>
			<SceneEnvironment />
			<SceneObjects />
		</Canvas>
	);
}

export default EditorCanvas;
