import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import { editorCommands, editorQueries } from "../../api";
import { arePointsEqual } from "../corner-move/get-source-corner-candidates";
import { RIGHT_BUTTON, RIGHT_CLICK_MAX_DISTANCE_PX } from "../insert-menu/use-insert-menu-trigger";
import type { ClientPoint } from "../scene-raycast";
import { DRAG_THRESHOLD_PX } from "../use-drag-interaction";
import { findMeasurePointer } from "./find-measure-pointer";

type UpdatePointerParams = {
	clientPoint: ClientPoint;
	isSnappingEnabled: boolean;
	isZAxisLocked: boolean;
};

// "Medir" tool: while it's active, the point under the pointer follows it (snapped to the corners,
// edge midpoints and edges of the objects unless Alt is pressed; during a measurement the axis comes
// from the raw cursor movement, or is Z while Shift is held, and a snap only sets the coordinate along
// it, see `findMeasurePointer`), a left click starts a measurement and the next one completes it
// (creating its guide line), and a right click cancels the measurement in progress (Esc too, see
// `useEditorShortcuts`). A left drag still orbits the camera and a right drag
// pans it. The tool stays active after each measurement.
// It must be used inside the `Canvas`, to access the camera.
export function useMeasureController(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function listenToMeasurePointer() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let lastClientPoint: ClientPoint | null = null;
			let leftPress: ClientPoint | null = null;
			let rightPress: ClientPoint | null = null;

			function updatePointer({
				clientPoint,
				isSnappingEnabled,
				isZAxisLocked,
			}: UpdatePointerParams): void {
				if (!editorQueries.isMeasureToolActive()) return;

				const { camera, scene } = get();
				const { axis, point } = findMeasurePointer({
					camera,
					canvasRect: gl.domElement.getBoundingClientRect(),
					clientPoint,
					isSnappingEnabled,
					isZAxisLocked,
					scene,
					start: editorQueries.getMeasurement()?.start ?? null,
				});
				const hasChanged =
					!arePointsEqual(editorQueries.getMeasurePointer(), point) ||
					editorQueries.getMeasureAxis() !== axis;

				// NOTE: Only stores real changes, so the preview doesn't re-render on every pointer move
				if (hasChanged) editorCommands.setMeasurePointer(point, axis);
			}

			function handlePointerMove(event: PointerEvent): void {
				lastClientPoint = { x: event.clientX, y: event.clientY };
				updatePointer({ clientPoint: lastClientPoint, ...getModifiers(event) });
			}

			// NOTE: During a measurement the last point is kept, so the measurement keeps its direction while
			//       the pointer is on the bottom toolbar (e.g. to type the distance and press Enter)
			function handlePointerLeave(): void {
				lastClientPoint = null;

				if (editorQueries.getMeasurement() === null) editorCommands.setMeasurePointer(null);
			}

			// NOTE: Pressing or releasing Alt or Shift updates the point without moving the pointer. Over the
			//       bottom toolbar (no `lastClientPoint`) the measurement keeps its axis, so Shift can be
			//       released before typing the distance of a Z measurement
			function handleModifierKeyChange(event: KeyboardEvent): void {
				if (!MODIFIER_KEYS.includes(event.key) || lastClientPoint === null) return;

				updatePointer({ clientPoint: lastClientPoint, ...getModifiers(event) });
			}

			function handlePointerDown(event: PointerEvent): void {
				const isActive = editorQueries.isMeasureToolActive();
				const clientPoint = { x: event.clientX, y: event.clientY };

				leftPress = isActive && event.button === 0 ? clientPoint : null;
				rightPress =
					isActive && event.button === RIGHT_BUTTON && editorQueries.getMeasurement() !== null
						? clientPoint
						: null;
			}

			function handlePointerUp(event: PointerEvent): void {
				if (event.button !== RIGHT_BUTTON || rightPress === null) return;

				const distance = getDistance(rightPress, event);
				rightPress = null;

				if (distance <= RIGHT_CLICK_MAX_DISTANCE_PX) editorCommands.cancelMeasurement();
			}

			// NOTE: It acts on `click` (listened on `window`, after the canvas handlers), like the corner
			//       move. A press that turned into a drag orbited the camera instead
			function handleClick(event: MouseEvent): void {
				if (leftPress === null) return;

				const distance = getDistance(leftPress, event);
				leftPress = null;

				const isClickOnCanvas = event.target instanceof Node && container.contains(event.target);

				if (!isClickOnCanvas || distance >= DRAG_THRESHOLD_PX) return;

				updatePointer({
					clientPoint: { x: event.clientX, y: event.clientY },
					...getModifiers(event),
				});

				if (editorQueries.getMeasurement() === null) editorCommands.startMeasurement();
				else editorCommands.completeMeasurement();
			}

			container.addEventListener("pointermove", handlePointerMove);
			container.addEventListener("pointerleave", handlePointerLeave);
			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);
			window.addEventListener("click", handleClick);
			window.addEventListener("keydown", handleModifierKeyChange);
			window.addEventListener("keyup", handleModifierKeyChange);

			return (): void => {
				container.removeEventListener("pointermove", handlePointerMove);
				container.removeEventListener("pointerleave", handlePointerLeave);
				container.removeEventListener("pointerdown", handlePointerDown);
				container.removeEventListener("pointerup", handlePointerUp);
				window.removeEventListener("click", handleClick);
				window.removeEventListener("keydown", handleModifierKeyChange);
				window.removeEventListener("keyup", handleModifierKeyChange);
			};
		},
		[get],
	);
}

// --- UTILS ---

// Keys whose press or release changes the point under the pointer
const MODIFIER_KEYS = ["Alt", "Shift"];

// Alt disables snapping, and Shift makes a measurement go along Z
function getModifiers(event: KeyboardEvent | MouseEvent): Omit<UpdatePointerParams, "clientPoint"> {
	return { isSnappingEnabled: !event.altKey, isZAxisLocked: event.shiftKey };
}

function getDistance(from: ClientPoint, event: MouseEvent): number {
	return Math.hypot(event.clientX - from.x, event.clientY - from.y);
}
