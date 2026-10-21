import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import { editorCommands, editorQueries, type HoveredSourceCorner } from "../../api";
import type { Vector3 } from "../../core/types";
import type { ClientPoint } from "../scene-raycast";
import { DRAG_THRESHOLD_PX } from "../use-drag-interaction";
import { findHoveredSourceCorner } from "./find-hovered-source-corner";
import { arePointsEqual } from "./get-source-corner-candidates";

type SourceCornerPress = {
	clientPoint: ClientPoint;
	corner: Vector3;
};

// First step of the corner move (moving mode only): tracks the source corner near the pointer while
// hovering a selected object, and a click (a press without dragging) on it starts the corner move.
// A press that turns into a drag keeps moving the selection as usual (`useMoveInteraction`).
// It must be used inside the `Canvas`, to access the camera.
export function useSourceCornerPicker(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function listenToSourceCornerPointer() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let press: SourceCornerPress | null = null;

			function handlePointerMove(event: PointerEvent): void {
				const { camera, scene } = get();
				const previous = editorQueries.getHoveredSourceCorner();
				// NOTE: Nothing is hovered while a button is pressed (e.g. dragging the selection)
				const hoveredSourceCorner =
					isPickingEnabled() && event.buttons === 0
						? findHoveredSourceCorner({
								camera,
								canvasRect: gl.domElement.getBoundingClientRect(),
								clientPoint: { x: event.clientX, y: event.clientY },
								previous,
								scene,
							})
						: null;

				updateHoveredSourceCorner(hoveredSourceCorner);
			}

			function handlePointerLeave(): void {
				updateHoveredSourceCorner(null);
			}

			// NOTE: Ctrl/⌘ + press toggles the object in the selection, so it never picks a corner
			function handlePointerDown(event: PointerEvent): void {
				const corner = editorQueries.getHoveredSourceCorner()?.corner ?? null;
				const isPlainLeftPress = event.button === 0 && !event.metaKey && !event.ctrlKey;

				press =
					isPickingEnabled() && isPlainLeftPress && corner !== null
						? { clientPoint: { x: event.clientX, y: event.clientY }, corner }
						: null;
			}

			// NOTE: The corner move starts on pointer up, before the `click` event, so R3F's
			//       `onPointerMissed` (a click on empty space) sees it active and keeps the selection
			function handlePointerUp(event: PointerEvent): void {
				if (press === null || event.button !== 0) return;

				const { clientPoint, corner } = press;
				const distance = Math.hypot(event.clientX - clientPoint.x, event.clientY - clientPoint.y);
				press = null;

				if (distance >= DRAG_THRESHOLD_PX || !isPickingEnabled()) return;

				editorCommands.startCornerMove({ sourceCorner: corner });
			}

			container.addEventListener("pointermove", handlePointerMove);
			container.addEventListener("pointerleave", handlePointerLeave);
			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);

			return (): void => {
				container.removeEventListener("pointermove", handlePointerMove);
				container.removeEventListener("pointerleave", handlePointerLeave);
				container.removeEventListener("pointerdown", handlePointerDown);
				container.removeEventListener("pointerup", handlePointerUp);
			};
		},
		[get],
	);
}

// --- UTILS ---

function isPickingEnabled(): boolean {
	return editorQueries.isMovingModeActive() && !editorQueries.isCornerMoveActive();
}

// NOTE: Only stores real changes, so the markers don't re-render on every pointer move
function updateHoveredSourceCorner(hoveredSourceCorner: HoveredSourceCorner | null): void {
	const previous = editorQueries.getHoveredSourceCorner();
	const isSame =
		previous?.objectId === hoveredSourceCorner?.objectId &&
		arePointsEqual(previous?.corner ?? null, hoveredSourceCorner?.corner ?? null);

	if (!isSame) editorCommands.setHoveredSourceCorner(hoveredSourceCorner);
}
