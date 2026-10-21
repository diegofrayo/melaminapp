import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands, editorQueries, type PointerTarget } from "../../api";
import { mmToSceneUnits } from "../../core/units";
import { arePointsEqual } from "../corner-move/get-source-corner-candidates";
import { RIGHT_BUTTON, RIGHT_CLICK_MAX_DISTANCE_PX } from "../insert-menu/use-insert-menu-trigger";
import {
	findPointerTarget,
	type PointerEmptySpaceFallback,
} from "../point-snapping/find-pointer-target";
import type { ClientPoint } from "../scene-raycast";
import { DRAG_THRESHOLD_PX } from "../use-drag-interaction";

type UpdatePointerParams = {
	clientPoint: ClientPoint;
	isSnappingEnabled: boolean;
};

// "Medir" tool: while it's active, the point under the pointer follows it (snapped to the corners,
// edge midpoints and edges of the objects unless Alt is pressed; during a measurement it always takes
// the start's Z, see `getMeasurePoint`), a left click starts a measurement and the next one completes it (creating its guide line), and a right click cancels the measurement in
// progress (Esc too, see `useEditorShortcuts`). A left drag still orbits the camera and a right drag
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

			function updatePointer({ clientPoint, isSnappingEnabled }: UpdatePointerParams): void {
				if (!editorQueries.isMeasureToolActive()) return;

				const { camera, scene } = get();
				const measurement = editorQueries.getMeasurement();
				const target = findPointerTarget({
					camera,
					canvasRect: gl.domElement.getBoundingClientRect(),
					clientPoint,
					emptySpaceFallback: getEmptySpaceFallback(measurement?.start.z ?? null),
					excludeObjectIds: [],
					isSnappingEnabled,
					scene,
				});
				const point = getMeasurePoint({ startZ: measurement?.start.z ?? null, target });

				// NOTE: Only stores real changes, so the preview doesn't re-render on every pointer move
				if (!arePointsEqual(editorQueries.getMeasurePointer(), point)) {
					editorCommands.setMeasurePointer(point);
				}
			}

			function handlePointerMove(event: PointerEvent): void {
				lastClientPoint = { x: event.clientX, y: event.clientY };
				updatePointer({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
			}

			// NOTE: During a measurement the last point is kept, so the measurement keeps its direction while
			//       the pointer is on the bottom toolbar (e.g. to type the distance and press Enter)
			function handlePointerLeave(): void {
				lastClientPoint = null;

				if (editorQueries.getMeasurement() === null) editorCommands.setMeasurePointer(null);
			}

			// NOTE: Pressing or releasing Alt updates the point without moving the pointer
			function handleAltKeyChange(event: KeyboardEvent): void {
				if (event.key !== "Alt" || lastClientPoint === null) return;

				updatePointer({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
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
					isSnappingEnabled: !event.altKey,
				});

				if (editorQueries.getMeasurement() === null) editorCommands.startMeasurement();
				else editorCommands.completeMeasurement();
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

// The Medir tool never falls back to the floor over empty space: before the first click there is no
// point (a measurement only starts on an object), and during a measurement the point is on the vertical
// X-Y plane through the start (snaps and faces win over it, but `getMeasurePoint` moves them to the
// start's Z too)
function getEmptySpaceFallback(startZ: number | null): PointerEmptySpaceFallback {
	if (startZ === null) return { type: "none" };

	return {
		type: "plane",
		plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), -mmToSceneUnits(startZ)),
	};
}

type GetMeasurePointParams = {
	// In millimeters. `null` before the first click
	startZ: number | null;
	target: PointerTarget | null;
};

// During a measurement the second point always takes the start's Z, whatever it snaps to or hits (a
// corner, edge or face of an object at another depth, or the measuring plane): X/Y come from the target,
// so snapping still sets the height or X exactly, but the marker, the preview and the guide stay in the
// start's X-Y plane. Before the first click the point is the target's own
// NOTE: It takes the start's Z exactly (it can have half millimeters, e.g. a corner), instead of the
//       rounded one of a plane hit
function getMeasurePoint({ startZ, target }: GetMeasurePointParams): PointerTarget["point"] | null {
	if (target === null) return null;
	if (startZ !== null) return { ...target.point, z: startZ };

	return target.point;
}

function getDistance(from: ClientPoint, event: MouseEvent): number {
	return Math.hypot(event.clientX - from.x, event.clientY - from.y);
}
