import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands } from "../api";

// Pixels the pointer must travel before a press becomes a drag, so simple clicks don't move anything
export const DRAG_THRESHOLD_PX = 3;

export type DragMoveEvent = {
	nativeEvent: PointerEvent;

	// Ray from the camera through the current pointer position, in scene units
	ray: THREE.Ray;
};

export type DragCallbacks = {
	onDragEnd?: () => void;
	onDragMove: (event: DragMoveEvent) => void;
};

type ControlsLike = { enabled: boolean };

type UseDragInteractionReturn = {
	startDrag: (event: ThreeEvent<PointerEvent>, callbacks: DragCallbacks) => void;
};

// Generic pointer drag for 3D interactions. While dragging it:
// - keeps listening even when the pointer leaves the object (listeners are attached to `window`)
// - disables the camera controls, so the camera doesn't orbit at the same time
// - provides the camera ray for the current pointer position, to intersect it with planes or axes
// - groups every change made during the drag into a single undo step
export function useDragInteraction(): UseDragInteractionReturn {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- UTILS ---
	function startDrag(event: ThreeEvent<PointerEvent>, callbacks: DragCallbacks): void {
		const { camera, controls, gl } = get();
		const cameraControls = controls as ControlsLike | null;
		const startX = event.nativeEvent.clientX;
		const startY = event.nativeEvent.clientY;
		const raycaster = new THREE.Raycaster();
		const pointer = new THREE.Vector2();
		let isDragging = false;
		let previousCursor = "";

		if (cameraControls) cameraControls.enabled = false;

		function handlePointerMove(nativeEvent: PointerEvent): void {
			if (!isDragging) {
				const distance = Math.hypot(nativeEvent.clientX - startX, nativeEvent.clientY - startY);
				if (distance < DRAG_THRESHOLD_PX) return;

				isDragging = true;
				previousCursor = document.body.style.cursor;
				document.body.style.cursor = "grabbing";
				editorCommands.beginTransaction();
			}

			const rect = gl.domElement.getBoundingClientRect();
			pointer.set(
				((nativeEvent.clientX - rect.left) / rect.width) * 2 - 1,
				-((nativeEvent.clientY - rect.top) / rect.height) * 2 + 1,
			);
			raycaster.setFromCamera(pointer, camera);
			callbacks.onDragMove({ nativeEvent, ray: raycaster.ray });
		}

		function handlePointerUp(): void {
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("pointerup", handlePointerUp);
			window.removeEventListener("pointercancel", handlePointerUp);

			if (cameraControls) cameraControls.enabled = true;

			if (isDragging) {
				// NOTE: Restores the hover cursor (e.g. "move") when the pointer is still over the same thing.
				//       If something else changed the cursor during the drag (the pointer left it), keep that one
				if (document.body.style.cursor === "grabbing") document.body.style.cursor = previousCursor;
				editorCommands.endTransaction();
				callbacks.onDragEnd?.();
			}
		}

		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("pointerup", handlePointerUp);
		window.addEventListener("pointercancel", handlePointerUp);
	}

	return { startDrag };
}
