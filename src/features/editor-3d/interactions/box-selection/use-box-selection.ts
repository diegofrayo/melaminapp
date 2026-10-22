import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands, editorQueries } from "../../api";
import type { AxisAlignedBox } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";
import { getObjectBox, isGuideObject } from "../../objects/registry";
import {
	setSelectionRectangle,
	useInteractionStore,
	type ScreenRectangle,
} from "../../store/interaction-store";

type ScreenPoint = {
	x: number;
	y: number;
};

// While the box selection is active, dragging with the left button draws a rectangle, and the visible
// objects touching it are selected (with their whole groups). Shift or Ctrl/⌘ adds them to the
// selection. A click without dragging selects the objects under the pointer, or clears the selection.
// Turning the mode off mid-drag (B, M, L or Esc) cancels the rectangle without changing the selection.
// NOTE: The left button events are stopped before they reach the objects and the camera controls,
//       so nothing is moved nor orbited while selecting. The right button still pans the camera.
export function useBoxSelection(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);
	const isBoxSelectionActive = useInteractionStore((state) => state.isBoxSelectionActive);

	// --- EFFECTS ---
	useEffect(
		function listenToBoxSelection() {
			if (!isBoxSelectionActive) return;

			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			// NOTE: Ends the drag in progress without selecting anything (called when the mode turns off mid-drag)
			let cancelDrag: (() => void) | null = null;

			function handlePointerDown(event: PointerEvent): void {
				if (event.button !== 0) return;

				event.stopPropagation();

				const canvasRect = gl.domElement.getBoundingClientRect();
				const start = { x: event.clientX - canvasRect.left, y: event.clientY - canvasRect.top };
				const isAdditive = event.shiftKey || event.metaKey || event.ctrlKey;
				let rectangle = getRectangle(start, start);

				function handlePointerMove(moveEvent: PointerEvent): void {
					rectangle = getRectangle(start, {
						x: moveEvent.clientX - canvasRect.left,
						y: moveEvent.clientY - canvasRect.top,
					});
					setSelectionRectangle(rectangle);
				}

				function stopDrag(): void {
					window.removeEventListener("pointermove", handlePointerMove);
					window.removeEventListener("pointerup", handlePointerUp);
					window.removeEventListener("pointercancel", handlePointerUp);
					setSelectionRectangle(null);
					cancelDrag = null;
				}

				function handlePointerUp(): void {
					stopDrag();
					editorCommands.selectObjects(getObjectIdsInRectangle(rectangle), {
						mode: isAdditive ? "add" : "replace",
					});
				}

				window.addEventListener("pointermove", handlePointerMove);
				window.addEventListener("pointerup", handlePointerUp);
				window.addEventListener("pointercancel", handlePointerUp);
				cancelDrag = stopDrag;
			}

			// NOTE: Clicks are handled on pointer up, so the ones of the 3D view are ignored
			function handleClick(event: MouseEvent): void {
				if (event.button === 0) event.stopPropagation();
			}

			function getObjectIdsInRectangle(rectangle: ScreenRectangle): string[] {
				const { camera, size } = get();

				// NOTE: Guides have no box and are selected only from the objects list
				return editorQueries
					.getVisibleObjects()
					.filter((object) => {
						if (isGuideObject(object)) return false;

						const objectRectangle = getProjectedRectangle({ box: getObjectBox(object), camera, size });

						return objectRectangle !== null && doRectanglesOverlap(rectangle, objectRectangle);
					})
					.map(({ id }) => id);
			}

			container.addEventListener("pointerdown", handlePointerDown, { capture: true });
			container.addEventListener("click", handleClick, { capture: true });
			container.addEventListener("dblclick", handleClick, { capture: true });

			return (): void => {
				cancelDrag?.();
				container.removeEventListener("pointerdown", handlePointerDown, { capture: true });
				container.removeEventListener("click", handleClick, { capture: true });
				container.removeEventListener("dblclick", handleClick, { capture: true });
			};
		},
		[get, isBoxSelectionActive],
	);
}

// --- UTILS ---

function getRectangle(start: ScreenPoint, end: ScreenPoint): ScreenRectangle {
	return {
		x: Math.min(start.x, end.x),
		y: Math.min(start.y, end.y),
		width: Math.abs(end.x - start.x),
		height: Math.abs(end.y - start.y),
	};
}

type GetProjectedRectangleParams = {
	box: AxisAlignedBox;
	camera: THREE.Camera;
	size: { height: number; width: number };
};

// Rectangle that the object box covers on the screen. Returns null when the object is (even partly)
// behind the camera, since its projection is not reliable.
function getProjectedRectangle({
	box,
	camera,
	size,
}: GetProjectedRectangleParams): ScreenRectangle | null {
	const corners = [box.min.x, box.max.x].flatMap((x) =>
		[box.min.y, box.max.y].flatMap((y) => [box.min.z, box.max.z].map((z) => ({ x, y, z }))),
	);
	const points: ScreenPoint[] = [];

	for (const corner of corners) {
		const projected = new THREE.Vector3(...vectorToSceneUnits(corner)).project(camera);
		if (projected.z > 1) return null;

		points.push({ x: ((projected.x + 1) / 2) * size.width, y: ((1 - projected.y) / 2) * size.height });
	}

	const xs = points.map(({ x }) => x);
	const ys = points.map(({ y }) => y);

	return getRectangle(
		{ x: Math.min(...xs), y: Math.min(...ys) },
		{ x: Math.max(...xs), y: Math.max(...ys) },
	);
}

function doRectanglesOverlap(a: ScreenRectangle, b: ScreenRectangle): boolean {
	return a.x <= b.x + b.width && b.x <= a.x + a.width && a.y <= b.y + b.height && b.y <= a.y + a.height;
}
