import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import { editorCommands, editorQueries } from "../../api";
import { RIGHT_BUTTON, RIGHT_CLICK_MAX_DISTANCE_PX } from "../insert-menu/use-insert-menu-trigger";
import type { ClientPoint } from "../scene-raycast";
import { DRAG_THRESHOLD_PX } from "../use-drag-interaction";
import { arePlacementPointersEqual, findPlacementPointer } from "./find-placement-pointer";

type UpdatePointerParams = {
	clientPoint: ClientPoint;
	isSnappingEnabled: boolean;
};

// Placement mode: while it's active, the point where a click would insert the object follows the pointer
// (snapped to the corners, edge midpoints and edges of the objects unless Alt is pressed, see
// `findPlacementPointer`), a left click inserts the object (or, for a measuring tape, picks its start and
// then inserts it), and a right click cancels the placement (Esc too, see `useEditorShortcuts`). A left
// drag still orbits the camera and a right drag pans it.
// It must be used inside the `Canvas`, to access the camera.
export function usePlacementController(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function listenToPlacementPointer() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let lastClientPoint: ClientPoint | null = null;
			let leftPress: ClientPoint | null = null;
			let rightPress: ClientPoint | null = null;

			function updatePointer({ clientPoint, isSnappingEnabled }: UpdatePointerParams): void {
				const placement = editorQueries.getPlacement();

				if (placement === null) return;

				const { camera, scene } = get();
				const pointer = findPlacementPointer({
					camera,
					canvasRect: gl.domElement.getBoundingClientRect(),
					clientPoint,
					isSnappingEnabled,
					placement,
					scene,
				});

				// NOTE: Only stores real changes, so the preview doesn't re-render on every pointer move
				if (
					!arePlacementPointersEqual({
						pointerA: editorQueries.getPlacementPointer(),
						pointerB: pointer,
					})
				) {
					editorCommands.setPlacementPointer(pointer);
				}
			}

			function handlePointerMove(event: PointerEvent): void {
				lastClientPoint = { x: event.clientX, y: event.clientY };
				updatePointer({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
			}

			// NOTE: Once a measuring tape has its start the last end is kept, so the tape keeps its direction
			//       while the pointer is on the bottom toolbar (e.g. to type the length and press Enter)
			function handlePointerLeave(): void {
				lastClientPoint = null;

				if ((editorQueries.getPlacement()?.start ?? null) === null)
					editorCommands.setPlacementPointer(null);
			}

			// NOTE: Pressing or releasing Alt updates the point without moving the pointer
			function handleAltKeyChange(event: KeyboardEvent): void {
				if (event.key !== "Alt" || lastClientPoint === null) return;

				updatePointer({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
			}

			function handlePointerDown(event: PointerEvent): void {
				const isActive = editorQueries.isPlacementActive();
				const clientPoint = { x: event.clientX, y: event.clientY };

				leftPress = isActive && event.button === 0 ? clientPoint : null;
				rightPress = isActive && event.button === RIGHT_BUTTON ? clientPoint : null;
			}

			function handlePointerUp(event: PointerEvent): void {
				if (event.button !== RIGHT_BUTTON || rightPress === null) return;

				const distance = getDistance(rightPress, event);
				rightPress = null;

				if (distance <= RIGHT_CLICK_MAX_DISTANCE_PX) editorCommands.cancelPlacement();
			}

			// NOTE: It acts on `click` (listened on `window`, after the canvas handlers), like the "Medir"
			//       tool. A press that turned into a drag orbited the camera instead
			function handleClick(event: MouseEvent): void {
				if (leftPress === null) return;

				const distance = getDistance(leftPress, event);
				leftPress = null;

				const isClickOnCanvas = event.target instanceof Node && container.contains(event.target);

				if (!isClickOnCanvas || distance >= DRAG_THRESHOLD_PX) return;

				updatePointer({
					clientPoint: { x: event.clientX, y: event.clientY },
					isSnappingEnabled: !event.altKey,
				});
				editorCommands.confirmPlacementPoint();
			}

			container.addEventListener("pointermove", handlePointerMove);
			container.addEventListener("pointerleave", handlePointerLeave);
			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);
			window.addEventListener("click", handleClick);
			window.addEventListener("keydown", handleAltKeyChange);
			window.addEventListener("keyup", handleAltKeyChange);

			return (): void => {
				container.removeEventListener("pointermove", handlePointerMove);
				container.removeEventListener("pointerleave", handlePointerLeave);
				container.removeEventListener("pointerdown", handlePointerDown);
				container.removeEventListener("pointerup", handlePointerUp);
				window.removeEventListener("click", handleClick);
				window.removeEventListener("keydown", handleAltKeyChange);
				window.removeEventListener("keyup", handleAltKeyChange);
			};
		},
		[get],
	);
}

// --- UTILS ---

function getDistance(from: ClientPoint, event: MouseEvent): number {
	return Math.hypot(event.clientX - from.x, event.clientY - from.y);
}
