"use client";

import { Canvas } from "@react-three/fiber";

import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import { editorCommands, editorQueries, useIsBoxSelectionActive, useIsCornerMoveActive } from "../api";
import BoxSelection from "../interactions/box-selection/box-selection";
import SelectionRectangle from "../interactions/box-selection/selection-rectangle";
import CornerMoveController from "../interactions/corner-move/corner-move-controller";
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
	const isCornerMoveActive = useIsCornerMoveActive();

	// --- COMPUTED STATES ---
	// NOTE: The class of the container wins over the cursor the objects set on the body when hovered
	const isCrosshairCursor = isBoxSelectionActive || isCornerMoveActive;

	// --- STYLES ---
	const classes = {
		container: cn("relative size-full overflow-hidden", isCrosshairCursor && "cursor-crosshair"),
	};

	// --- HANDLERS ---
	// NOTE: During a corner move, a click on empty space moves the selection to the floor instead
	function handlePointerMissed(): void {
		if (editorQueries.isCornerMoveActive()) return;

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
				<CornerMoveController />
			</Canvas>
			<SelectionRectangle />
			<ZoomButtons />
			<InsertMenuPopup />
		</Box>
	);
}

export default EditorCanvas;
