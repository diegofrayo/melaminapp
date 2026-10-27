import * as THREE from "three";

import { editorCommands, editorQueries } from "../../api";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { mmToSceneUnits } from "../../core/units";
import { getDistanceAlongAxis } from "../ray-math";
import type { DragMoveEvent } from "../use-drag-interaction";
import { applyResizeDrag } from "./apply-resize-drag";
import { getAxisScreenDirections, pickCornerResizeAxis } from "./corner-resize-axis";

// Face of each axis a box corner is on
export type CornerSides = Record<Axis, 1 | -1>;

type CreateCornerResizeDragMoveParams = {
	// Box of the objects when the drag started
	box: AxisAlignedBox;

	camera: THREE.Camera;
	objectIds: string[];

	// Axes the objects can be resized along
	resizableAxes: Axis[];

	sides: CornerSides;

	// Pointer position when the drag started, in pixels (`clientX`/`clientY`)
	startPointer: { x: number; y: number };

	// Size of the canvas, in pixels
	viewport: { height: number; width: number };
};

// Returns the `onDragMove` of a corner handle drag. Only one axis changes at a time: on every move,
// the one whose on-screen direction at the corner is the most aligned with the pointer movement since
// the press. When it switches, the previous axis goes back to its size at drag start. The dragged face
// moves like with the face handles (snapping, Alt, Ctrl/⌘ for a single object, see `applyResizeDrag`).
export function createCornerResizeDragMove({
	box,
	camera,
	objectIds,
	resizableAxes,
	sides,
	startPointer,
	viewport,
}: CreateCornerResizeDragMoveParams): (event: DragMoveEvent) => void {
	const corner = new THREE.Vector3(
		sides.x === 1 ? box.max.x : box.min.x,
		sides.y === 1 ? box.max.y : box.min.y,
		sides.z === 1 ? box.max.z : box.min.z,
	).multiplyScalar(mmToSceneUnits(1));
	const directions = getAxisScreenDirections({ axes: resizableAxes, camera, origin: corner, viewport });
	const otherBoxes = editorQueries.getObjectBoxes({ excludeObjectIds: objectIds });
	const planes = editorQueries.getGuideSnapPlanes();
	let activeAxis: Axis | null = null;

	return function handleDragMove({ nativeEvent, ray }) {
		const axis = pickCornerResizeAxis({
			directions,
			movement: { x: nativeEvent.clientX - startPointer.x, y: nativeEvent.clientY - startPointer.y },
		});

		if (axis === null) return;

		if (activeAxis !== null && activeAxis !== axis) {
			editorCommands.resizeObjects(objectIds, {
				axis: activeAxis,
				min: box.min[activeAxis],
				side: sides[activeAxis],
				size: box.max[activeAxis] - box.min[activeAxis],
			});
		}

		activeAxis = axis;

		const axisDirection = new THREE.Vector3().setComponent(AXIS_INDEX[axis], sides[axis]);
		const distance =
			getDistanceAlongAxis({ axisDirection, axisOrigin: corner, ray }) / mmToSceneUnits(1);

		applyResizeDrag({
			axis,
			box,
			distance,
			nativeEvent,
			objectIds,
			otherBoxes,
			planes,
			side: sides[axis],
		});
	};
}

// --- CONSTANTS ---

const AXIS_INDEX: Record<Axis, number> = { x: 0, y: 1, z: 2 };
