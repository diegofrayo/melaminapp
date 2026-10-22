import { useEffect } from "react";
import { useThree, type RootState } from "@react-three/fiber";

import { editorQueries } from "../../api";
import type { InsertionTarget } from "../../core/placement";
import { setInsertMenu } from "../../store/interaction-store";
import { createPointerRaycaster, findFloorHit, findObjectFaceHit } from "../scene-raycast";

// NOTE: The right button also pans the camera, so the menu only opens when the pointer barely moved
export const RIGHT_CLICK_MAX_DISTANCE_PX = 4;
export const RIGHT_BUTTON = 2;

// A right click (without dragging) on the 3D view opens the insert menu, with the point of the floor or
// the face of the object under the pointer. It must be used inside the `Canvas`, to access the camera.
export function useInsertMenuTrigger(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function listenToRightClicks() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let pressPoint: { x: number; y: number } | null = null;

			// NOTE: A right click during a corner move, a measurement or a placement cancels it instead (checked
			//       on press, because it's already cancelled when the button is released)
			function handlePointerDown(event: PointerEvent): void {
				const isMenuClick =
					event.button === RIGHT_BUTTON &&
					!editorQueries.isCornerMoveActive() &&
					editorQueries.getMeasurement() === null &&
					!editorQueries.isPlacementActive();

				pressPoint = isMenuClick ? { x: event.clientX, y: event.clientY } : null;
			}

			function handlePointerUp(event: PointerEvent): void {
				if (event.button !== RIGHT_BUTTON || pressPoint === null) return;

				const distance = Math.hypot(event.clientX - pressPoint.x, event.clientY - pressPoint.y);
				pressPoint = null;

				if (distance > RIGHT_CLICK_MAX_DISTANCE_PX) return;

				setInsertMenu({
					screenPoint: { x: event.clientX, y: event.clientY },
					target: findInsertionTarget({ event, state: get() }),
				});
			}

			// NOTE: The browser menu would cover the insert menu
			function handleContextMenu(event: MouseEvent): void {
				event.preventDefault();
			}

			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);
			container.addEventListener("contextmenu", handleContextMenu);

			return (): void => {
				container.removeEventListener("pointerdown", handlePointerDown);
				container.removeEventListener("pointerup", handlePointerUp);
				container.removeEventListener("contextmenu", handleContextMenu);
			};
		},
		[get],
	);
}

// --- UTILS ---

type FindInsertionTargetParams = {
	event: PointerEvent;
	state: RootState;
};

// The face of the closest visible object under the pointer, or the floor
function findInsertionTarget({ event, state }: FindInsertionTargetParams): InsertionTarget | null {
	const { camera, gl, scene } = state;
	const raycaster = createPointerRaycaster({
		camera,
		canvasRect: gl.domElement.getBoundingClientRect(),
		clientPoint: { x: event.clientX, y: event.clientY },
	});
	const objectHit = findObjectFaceHit({ raycaster, scene });

	if (objectHit !== null) return { normal: objectHit.normal, point: objectHit.point };

	const floorPoint = findFloorHit(raycaster.ray);

	return floorPoint === null ? null : { normal: { axis: "y", direction: 1 }, point: floorPoint };
}
