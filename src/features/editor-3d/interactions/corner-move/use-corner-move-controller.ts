import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import { editorCommands, editorQueries, useSelectedObjectIds, type CornerMoveTarget } from "../../api";
import { RIGHT_BUTTON, RIGHT_CLICK_MAX_DISTANCE_PX } from "../insert-menu/use-insert-menu-trigger";
import { findPointerTarget } from "../point-snapping/find-pointer-target";
import type { ClientPoint } from "../scene-raycast";
import { DRAG_THRESHOLD_PX } from "../use-drag-interaction";
import { arePointsEqual } from "./get-source-corner-candidates";

type UpdateTargetParams = {
	clientPoint: ClientPoint;
	isSnappingEnabled: boolean;
};

// Second step of the corner move, once the source corner is picked: the target follows the pointer
// (snapping unless Alt is pressed), a left click moves the selection onto it and Esc (see
// `useEditorShortcuts`) or a right click cancels it. A left drag still orbits the camera and a right drag
// pans it. Changing the selection or any of the moving objects cancels it too.
// It must be used inside the `Canvas`, to access the camera.
export function useCornerMoveController(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);
	const selectedObjectIds = useSelectedObjectIds();

	// --- EFFECTS ---
	useEffect(
		function cancelOnSelectionChange() {
			if (editorQueries.isCornerMoveActive()) editorCommands.cancelCornerMove();
		},
		[selectedObjectIds],
	);

	useEffect(function cancelOnMovingObjectsChange() {
		return editorQueries.subscribeToScene(({ objects }) => {
			editorCommands.cancelCornerMoveIfObjectsChanged(objects);
		});
	}, []);

	useEffect(
		function listenToCornerMovePointer() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let lastClientPoint: ClientPoint | null = null;
			let leftPress: ClientPoint | null = null;
			let rightPress: ClientPoint | null = null;

			function updateTarget({ clientPoint, isSnappingEnabled }: UpdateTargetParams): void {
				const cornerMove = editorQueries.getCornerMove();

				if (cornerMove === null) return;

				const { camera, scene } = get();
				const target = findPointerTarget({
					camera,
					canvasRect: gl.domElement.getBoundingClientRect(),
					clientPoint,
					excludeObjectIds: cornerMove.objectIds,
					isSnappingEnabled,
					scene,
				});

				if (!areTargetsEqual(cornerMove.target, target)) editorCommands.setCornerMoveTarget(target);
			}

			function handlePointerMove(event: PointerEvent): void {
				lastClientPoint = { x: event.clientX, y: event.clientY };
				updateTarget({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
			}

			// NOTE: Pressing or releasing Alt updates the target without moving the pointer
			function handleAltKeyChange(event: KeyboardEvent): void {
				if (event.key !== "Alt" || lastClientPoint === null) return;

				updateTarget({ clientPoint: lastClientPoint, isSnappingEnabled: !event.altKey });
			}

			// NOTE: Only presses that start while the corner move is active count, so the click that picked
			//       the source corner never completes it
			function handlePointerDown(event: PointerEvent): void {
				const isActive = editorQueries.isCornerMoveActive();
				const clientPoint = { x: event.clientX, y: event.clientY };

				leftPress = isActive && event.button === 0 ? clientPoint : null;
				rightPress = isActive && event.button === RIGHT_BUTTON ? clientPoint : null;
				editorCommands.setIsCornerMoveRightPress(rightPress !== null);
			}

			function handlePointerUp(event: PointerEvent): void {
				if (event.button !== RIGHT_BUTTON || rightPress === null) return;

				const distance = getDistance(rightPress, event);
				rightPress = null;

				if (distance <= RIGHT_CLICK_MAX_DISTANCE_PX) editorCommands.cancelCornerMove();
			}

			// NOTE: It completes on `click` (listened on `window`, after the canvas handlers), so R3F's
			//       `onPointerMissed` for the same click still sees the corner move active and keeps the
			//       selection. A press that turned into a drag orbited the camera instead
			function handleClick(event: MouseEvent): void {
				if (leftPress === null) return;

				const distance = getDistance(leftPress, event);
				leftPress = null;

				const isClickOnCanvas = event.target instanceof Node && container.contains(event.target);

				if (!isClickOnCanvas || distance >= DRAG_THRESHOLD_PX) return;

				updateTarget({
					clientPoint: { x: event.clientX, y: event.clientY },
					isSnappingEnabled: !event.altKey,
				});
				editorCommands.completeCornerMove();
			}

			container.addEventListener("pointermove", handlePointerMove);
			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);
			window.addEventListener("click", handleClick);
			window.addEventListener("keydown", handleAltKeyChange);
			window.addEventListener("keyup", handleAltKeyChange);

			return (): void => {
				container.removeEventListener("pointermove", handlePointerMove);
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

// NOTE: Only stores real changes, so the preview doesn't re-render on every pointer move
function areTargetsEqual(targetA: CornerMoveTarget | null, targetB: CornerMoveTarget | null): boolean {
	if (targetA === null || targetB === null) return targetA === targetB;

	return targetA.kind === targetB.kind && arePointsEqual(targetA.point, targetB.point);
}
