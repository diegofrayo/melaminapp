"use client";

import { Canvas } from "@react-three/fiber";

import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import { editorCommands, useIsBoxSelectionActive } from "../api";
import BoxSelection from "../interactions/box-selection/box-selection";
import SelectionRectangle from "../interactions/box-selection/selection-rectangle";
import InsertMenuPopup from "../interactions/insert-menu/insert-menu";
import InsertMenuTrigger from "../interactions/insert-menu/insert-menu-trigger";
import { useEditorShortcuts } from "../shortcuts/use-editor-shortcuts";
import SceneEnvironment from "./scene-environment";
import SceneObjects from "./scene-objects";
import ZoomButtons from "./zoom-buttons";

const CAMERA_SETTINGS = { fov: 45, near: 0.01, far: 100, position: [1.6, 1.2, 2] } as const;

function EditorCanvas(): React.ReactElement {
	// --- HOOKS ---
	useEditorShortcuts();
	const isBoxSelectionActive = useIsBoxSelectionActive();

	// --- STYLES ---
	const classes = {
		container: cn("relative size-full overflow-hidden", isBoxSelectionActive && "cursor-crosshair"),
	};

	// --- HANDLERS ---
	function handlePointerMissed(): void {
		editorCommands.clearSelection();
	}

	return (
		<Box className={classes.container}>
			<Canvas
				camera={CAMERA_SETTINGS}
				shadows
				onPointerMissed={handlePointerMissed}
			>
				<SceneEnvironment />
				<SceneObjects />
				<BoxSelection />
				<InsertMenuTrigger />
			</Canvas>
			<SelectionRectangle />
			<ZoomButtons />
			<InsertMenuPopup />
		</Box>
	);
}

export default EditorCanvas;
