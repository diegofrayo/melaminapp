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
	useIsPlacementActive,
} from "../api";
import BoxSelection from "../interactions/box-selection/box-selection";
import SelectionRectangle from "../interactions/box-selection/selection-rectangle";
import CornerMoveController from "../interactions/corner-move/corner-move-controller";
import InsertMenuPopup from "../interactions/insert-menu/insert-menu";
import InsertMenuTrigger from "../interactions/insert-menu/insert-menu-trigger";
import MeasureController from "../interactions/measure/measure-controller";
import PlacementController from "../interactions/placement/placement-controller";
import { useEditorShortcuts } from "../shortcuts/use-editor-shortcuts";
import SceneEnvironment from "./scene-environment";
import { CAMERA_SETTINGS } from "./scene-environment.constants";
import SceneObjects from "./scene-objects";
import ZoomButtons from "./zoom-buttons";

type EditorCanvasProps = {
	// Optional props
	areShortcutsEnabled?: boolean;
};

function EditorCanvas({ areShortcutsEnabled = true }: EditorCanvasProps): React.ReactElement {
	// --- HOOKS ---
	useEditorShortcuts({ isEnabled: areShortcutsEnabled });
	const isBoxSelectionActive = useIsBoxSelectionActive();
	const isCornerMoveActive = useIsCornerMoveActive();
	const isMeasureToolActive = useIsMeasureToolActive();
	const isPlacementActive = useIsPlacementActive();

	// --- COMPUTED STATES ---
	// NOTE: The class of the container wins over the cursor the objects set on the body when hovered
	const isCrosshairCursor =
		isBoxSelectionActive || isCornerMoveActive || isMeasureToolActive || isPlacementActive;

	// --- STYLES ---
	const classes = {
		container: cn("relative size-full overflow-hidden", isCrosshairCursor && "cursor-crosshair"),
	};

	// --- HANDLERS ---
	// NOTE: R3F also calls it for `contextmenu`, but right clicks never change the selection (they open the
	//       insert menu or cancel a corner move or a measurement). During a corner move, a click on empty
	//       space moves the selection to the floor instead, with the "Medir" tool active it measures, and
	//       in the placement mode it inserts an object, so none of them clears the selection
	function handlePointerMissed(event: MouseEvent): void {
		if (
			event.type === "contextmenu" ||
			editorQueries.isCornerMoveActive() ||
			editorQueries.isMeasureToolActive() ||
			editorQueries.isPlacementActive()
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
				<PlacementController />
			</Canvas>
			<SelectionRectangle />
			<ZoomButtons />
			<InsertMenuPopup />
		</Box>
	);
}

export default EditorCanvas;
