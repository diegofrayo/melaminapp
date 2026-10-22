import * as THREE from "three";

import type { Placement, PlacementPointer } from "../../api";
import type { InsertionTarget } from "../../core/placement";
import type { Axis, Vector3 } from "../../core/types";
import { mmToSceneUnits, sceneUnitsToMm, vectorToSceneUnits } from "../../core/units";
import { GUIDE_LINE_HALF_LENGTH_MM } from "../../objects/guide-line/guide-line.constants";
import { findPointerSnapTarget, findPointerTarget } from "../point-snapping/find-pointer-target";
import { getScreenDistance, type ScreenContext } from "../point-snapping/screen-distance";
import { getDistanceAlongAxis } from "../ray-math";
import { createPointerRaycaster, findObjectFaceHit } from "../scene-raycast";

const FLOOR_NORMAL: InsertionTarget["normal"] = { axis: "y", direction: 1 };

// The tape is drawn along the world axes only, in this order of preference on a tie
const TAPE_AXES: Axis[] = ["x", "z", "y"];

// In scene units: the farthest the end of a tape can follow the pointer from its start (100 m)
const MAX_TAPE_OFFSET = mmToSceneUnits(GUIDE_LINE_HALF_LENGTH_MM);

type FindPlacementPointerParams = ScreenContext & {
	isSnappingEnabled: boolean;
	placement: Placement;
	scene: THREE.Scene;
};

// Where a click would insert the object of the placement in progress:
// - Any type but a measuring tape, and the start of a measuring tape: the point under the pointer snapped
//   to the corners, edge midpoints and edges of the objects (unless Alt is pressed), else the point of
//   the face of the object under it, else the point of the floor (see `findPointerTarget`). The surface
//   is the face of the object under the pointer, or the floor when there's none. `null` when the ray
//   misses the floor too (e.g. the sky).
// - The end of a measuring tape: see `findTapeEndPointer`
export function findPlacementPointer({
	isSnappingEnabled,
	placement,
	scene,
	...screen
}: FindPlacementPointerParams): PlacementPointer | null {
	if (placement.start !== null) {
		return findTapeEndPointer({ isSnappingEnabled, screen, start: placement.start });
	}

	const target = findPointerTarget({ ...screen, excludeObjectIds: [], isSnappingEnabled, scene });

	if (target === null) return null;

	// NOTE: A measuring tape is a line, so it just starts at the point
	const normal =
		placement.type === "measuring-tape" ? FLOOR_NORMAL : findSurfaceNormal({ scene, screen });

	return { axis: null, target: { normal, point: target.point } };
}

type ArePlacementPointersEqualParams = {
	pointerA: PlacementPointer | null;
	pointerB: PlacementPointer | null;
};

export function arePlacementPointersEqual({
	pointerA,
	pointerB,
}: ArePlacementPointersEqualParams): boolean {
	if (pointerA === null || pointerB === null) return pointerA === pointerB;

	const { normal: normalA, point: pointA } = pointerA.target;
	const { normal: normalB, point: pointB } = pointerB.target;

	return (
		pointerA.axis === pointerB.axis &&
		normalA.axis === normalB.axis &&
		normalA.direction === normalB.direction &&
		pointA.x === pointB.x &&
		pointA.y === pointB.y &&
		pointA.z === pointB.z
	);
}

// --- UTILS ---

type FindSurfaceNormalParams = {
	scene: THREE.Scene;
	screen: ScreenContext;
};

// Direction of the face of the closest visible object under the pointer, or the floor's (up)
function findSurfaceNormal({ scene, screen }: FindSurfaceNormalParams): InsertionTarget["normal"] {
	const faceHit = findObjectFaceHit({ raycaster: createPointerRaycaster(screen), scene });

	return faceHit?.normal ?? FLOOR_NORMAL;
}

type FindTapeEndPointerParams = {
	isSnappingEnabled: boolean;
	screen: ScreenContext;
	// In millimeters
	start: Vector3;
};

// End of a measuring tape under the pointer. The axis (X, Y or Z) is the one whose line through the start
// passes closest to the pointer on screen, and the raw end is the point of that line closest to the
// pointer ray (never below the floor). With snapping, a snap target (corner, edge midpoint or edge; faces
// don't count) only sets the coordinate along that axis and the other ones are the start's, so snapping
// can never change the axis nor pull the tape off it. `null` when every axis line is behind the camera
function findTapeEndPointer({
	isSnappingEnabled,
	screen,
	start,
}: FindTapeEndPointerParams): PlacementPointer | null {
	const { ray } = createPointerRaycaster(screen);
	const startInSceneUnits = new THREE.Vector3(...vectorToSceneUnits(start));
	let closest: { axis: Axis; distance: number; point: Vector3 } | null = null;

	for (const axis of TAPE_AXES) {
		const axisDirection = new THREE.Vector3();
		axisDirection[axis] = 1;

		const offset = THREE.MathUtils.clamp(
			getDistanceAlongAxis({ axisDirection, axisOrigin: startInSceneUnits, ray }),
			-MAX_TAPE_OFFSET,
			MAX_TAPE_OFFSET,
		);
		const point = { ...start, [axis]: start[axis] + Math.round(sceneUnitsToMm(offset)) };
		const distance = getScreenDistance({ point, screen });

		if (distance !== null && (closest === null || distance < closest.distance)) {
			closest = { axis, distance, point: { ...point, y: Math.max(0, point.y) } };
		}
	}

	if (closest === null) return null;

	const { axis } = closest;
	const snapTarget = isSnappingEnabled
		? findPointerSnapTarget({ ...screen, excludeObjectIds: [] })
		: null;
	const point = snapTarget === null ? closest.point : { ...start, [axis]: snapTarget.point[axis] };

	return { axis, target: { normal: FLOOR_NORMAL, point } };
}
