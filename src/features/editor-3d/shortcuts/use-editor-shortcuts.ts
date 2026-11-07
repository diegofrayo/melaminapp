import { useEffect } from "react";

import { editorCommands, editorQueries } from "../api";
import type { Vector3 } from "../core/types";
import { useEditorStore } from "../store/editor-store";
import { useInteractionStore } from "../store/interaction-store";

const NUDGE_STEP_MM = 10;
const LARGE_NUDGE_STEP_MM = 100;

// Arrow keys move the selected object on the floor plane. Up moves it away from the front view.
const NUDGE_DIRECTIONS: Record<string, Partial<Vector3>> = {
	ArrowDown: { z: 1 },
	ArrowLeft: { x: -1 },
	ArrowRight: { x: 1 },
	ArrowUp: { z: -1 },
};

type UseEditorShortcutsParams = {
	// NOTE: `false` while the editor is mounted but hidden, so no key changes a scene the user can't see
	isEnabled: boolean;
};

// Keyboard shortcuts for the editor. They are ignored while typing in a form field, so the native
// undo/redo of the inputs keeps working, and while the focus is inside an open dialog.
export function useEditorShortcuts({ isEnabled }: UseEditorShortcutsParams): void {
	useEffect(
		function registerEditorShortcuts() {
			if (!isEnabled) return undefined;

			function handleKeyDown(event: KeyboardEvent): void {
				if (shouldIgnoreEvent(event.target)) return;

				const isModifierPressed = event.metaKey || event.ctrlKey;
				const key = event.key.toLowerCase();

				if (isModifierPressed && key === "z") {
					event.preventDefault();
					if (event.shiftKey) editorCommands.redo();
					else editorCommands.undo();
				} else if (isModifierPressed && key === "y") {
					event.preventDefault();
					editorCommands.redo();
				} else if (isModifierPressed && key === "a") {
					event.preventDefault();
					editorCommands.selectAll();
				} else if (!isModifierPressed && event.shiftKey && key === "h") {
					editorCommands.showAllObjects();
				} else if (!isModifierPressed && key === "b") {
					editorCommands.toggleBoxSelection();
				} else if (!isModifierPressed && key === "m") {
					editorCommands.toggleMovingMode();
				} else if (!isModifierPressed && key === "l") {
					editorCommands.toggleMeasureTool();
				} else if (key === "escape") {
					// NOTE: The first Esc cancels the corner move, the measurement or the placement in progress, or
					//       turns the "Medir" tool off, or leaves the box selection, the next one clears the selection
					if (editorQueries.isCornerMoveActive()) editorCommands.cancelCornerMove();
					else if (editorQueries.getMeasurement() !== null) editorCommands.cancelMeasurement();
					else if (editorQueries.isPlacementActive()) editorCommands.cancelPlacement();
					else if (editorQueries.isMeasureToolActive()) editorCommands.setMeasureToolActive(false);
					else if (useInteractionStore.getState().isBoxSelectionActive)
						editorCommands.setBoxSelectionActive(false);
					else editorCommands.clearSelection();
				} else {
					handleSelectedObjectShortcut(event);
				}
			}

			// NOTE: Ctrl+V is handled with the paste event instead of the keydown one, because it gives
			//       access to the system clipboard without asking the user for permission
			function handlePaste(event: ClipboardEvent): void {
				if (shouldIgnoreEvent(event.target)) return;

				const text = event.clipboardData?.getData("text/plain") ?? "";

				if (text === "") return;

				event.preventDefault();
				editorCommands.pasteObjects(text);
			}

			window.addEventListener("keydown", handleKeyDown);
			window.addEventListener("paste", handlePaste);

			return (): void => {
				window.removeEventListener("keydown", handleKeyDown);
				window.removeEventListener("paste", handlePaste);
			};
		},
		[isEnabled],
	);
}

// --- UTILS ---

function handleSelectedObjectShortcut(event: KeyboardEvent): void {
	const { selectedObjectIds } = useEditorStore.getState();
	const isModifierPressed = event.metaKey || event.ctrlKey;
	const key = event.key.toLowerCase();
	const nudgeDirection = NUDGE_DIRECTIONS[event.key];

	if (selectedObjectIds.length === 0) return;

	if (event.key === "Delete" || event.key === "Backspace") {
		event.preventDefault();
		editorCommands.removeObjects(selectedObjectIds);
	} else if (isModifierPressed && key === "c") {
		event.preventDefault();
		editorCommands.copyObjects(selectedObjectIds);
	} else if (isModifierPressed && key === "d") {
		event.preventDefault();
		editorCommands.duplicateObjects(selectedObjectIds);
	} else if (isModifierPressed && key === "g") {
		event.preventDefault();
		if (event.shiftKey) editorCommands.ungroupObjects(selectedObjectIds);
		else editorCommands.groupObjects(selectedObjectIds);
	} else if (!isModifierPressed && !event.shiftKey && key === "h") {
		const { objects } = useEditorStore.getState();
		const areAllHidden = objects
			.filter((object) => selectedObjectIds.includes(object.id))
			.every((object) => object.isHidden);

		editorCommands.setObjectsHidden(selectedObjectIds, !areAllHidden);
	} else if (nudgeDirection !== undefined) {
		const step = event.shiftKey ? LARGE_NUDGE_STEP_MM : NUDGE_STEP_MM;

		event.preventDefault();
		editorCommands.nudgeObjects(selectedObjectIds, {
			x: (nudgeDirection.x ?? 0) * step,
			z: (nudgeDirection.z ?? 0) * step,
		});
	}
}

function shouldIgnoreEvent(target: EventTarget | null): boolean {
	return isTypingInFormField(target) || isInsideDialog(target);
}

// NOTE: The listeners are on `window`, so keys pressed in a modal (e.g. the Esc that closes it) would
//       also act on the scene behind it. Base UI's Dialog/AlertDialog popups have these roles
function isInsideDialog(target: EventTarget | null): boolean {
	return target instanceof Element && target.closest('[role="dialog"], [role="alertdialog"]') !== null;
}

function isTypingInFormField(target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
	);
}
