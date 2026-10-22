"use client";

import { Canvas } from "@react-three/fiber";

import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import {
	editorCommands,
	editorQueries,
	useIsBoxSelectionActive,
	useIsCornerMoveActive,
	useIsMeasureToolActive,
} from "../api";
import BoxSelection from "../interactions/box-selection/box-selection";
import SelectionRectangle from "../interactions/box-selection/selection-rectangle";
import CornerMoveController from "../interactions/corner-move/corner-move-controller";
import InsertMenuPopup from "../interactions/insert-menu/insert-menu";
import InsertMenuTrigger from "../interactions/insert-menu/insert-menu-trigger";
import MeasureController from "../interactions/measure/measure-controller";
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
	const isMeasureToolActive = useIsMeasureToolActive();

	// --- COMPUTED STATES ---
	// NOTE: The class of the container wins over the cursor the objects set on the body when hovered
	const isCrosshairCursor = isBoxSelectionActive || isCornerMoveActive || isMeasureToolActive;

	// --- STYLES ---
	const classes = {
		container: cn("relative size-full overflow-hidden", isCrosshairCursor && "cursor-crosshair"),
	};

	// --- HANDLERS ---
	// NOTE: During a corner move, a click on empty space moves the selection to the floor instead, and
	//       with the "Medir" tool active it measures, so neither clears the selection. The right click
	//       that cancels a corner move doesn't either, also when its `contextmenu` comes after the
	//       release (Windows), once the corner move is already cancelled
	function handlePointerMissed(event: MouseEvent): void {
		const isCornerMoveContextMenu =
			event.type === "contextmenu" && editorQueries.isCornerMoveRightPress();

		if (
			editorQueries.isCornerMoveActive() ||
			editorQueries.isMeasureToolActive() ||
			isCornerMoveContextMenu
		) {
			return;
		}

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
				<MeasureController />
			</Canvas>
			<SelectionRectangle />
			<ZoomButtons />
			<InsertMenuPopup />
		</Box>
	);
}

export default EditorCanvas;
