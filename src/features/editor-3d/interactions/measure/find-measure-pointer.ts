import * as THREE from "three";

import { getMeasurementAxis, type MeasurementAxis } from "../../core/measurement";
import type { Vector3 } from "../../core/types";
import { mmToSceneUnits, sceneUnitsToMm, vectorToSceneUnits } from "../../core/units";
import { GUIDE_LINE_HALF_LENGTH_MM } from "../../objects/guide-line/guide-line.constants";
import {
	findPointerPlanePoint,
	findPointerSnapTarget,
	findPointerTarget,
} from "../point-snapping/find-pointer-target";
import type { ScreenContext } from "../point-snapping/screen-distance";
import { getDistanceAlongAxis } from "../ray-math";
import { createPointerRaycaster } from "../scene-raycast";

// In scene units: the farthest the end of a Z measurement can follow the pointer from its start (100 m)
const MAX_Z_OFFSET = mmToSceneUnits(GUIDE_LINE_HALF_LENGTH_MM);

type FindMeasurePointerParams = ScreenContext & {
	isSnappingEnabled: boolean;
	// Shift is held: a measurement in progress goes along Z (see `findZAxisPointer`)
	isZAxisLocked: boolean;
	scene: THREE.Scene;
	// In millimeters. `null` before the first click
	start: Vector3 | null;
};

type FindMeasurePointerReturn = {
	// Axis the measurement goes along. `null` before the first click, or to use the dominant axis of
	// `point - start`
	axis: MeasurementAxis | null;
	// In millimeters. `null` when there is no point
	point: Vector3 | null;
};

// Point of the "Medir" tool under the pointer:
// - Before the first click: the snapped point or face of the object under the pointer (its own Z), and
//   nothing over empty space (a measurement only starts on an object).
// - During a measurement: the axis (X or Y) comes from the raw cursor point on the vertical X-Y plane
//   through the start (the dominant one of its movement), never from the snapped point. With snapping,
//   a snap target (corner, edge midpoint or edge; faces don't count) only sets the coordinate along that
//   axis and the other ones are the start's, so snapping can never change the axis nor pull the point
//   sideways or to another depth. Without a snap target, or with snapping disabled (Alt), it's the raw
//   cursor point on that plane.
//   When that plane gives no point (seen almost edge-on, or hit too far away), the axis is the dominant
//   one of the snap target, which takes the start's Z (and nothing without a snap target or with Alt).
//   While Shift is held (`isZAxisLocked`), the axis is Z instead (see `findZAxisPointer`)
export function findMeasurePointer({
	isSnappingEnabled,
	isZAxisLocked,
	scene,
	start,
	...screen
}: FindMeasurePointerParams): FindMeasurePointerReturn {
	if (start === null) {
		return { axis: null, point: findTargetPoint({ isSnappingEnabled, scene, screen }) };
	}

	if (isZAxisLocked) return findZAxisPointer({ isSnappingEnabled, screen, start });

	const cursorPoint = findPointerPlanePoint({ ...screen, plane: getStartPlane(start.z) });
	// NOTE: Faces don't count during a measurement: a face behind (or in front of) the start's plane would
	//       set the measured coordinate at its own depth, far from the cursor
	const snapPoint = isSnappingEnabled ? findSnapPoint(screen) : null;

	if (cursorPoint === null) {
		return { axis: null, point: snapPoint === null ? null : { ...snapPoint, z: start.z } };
	}

	// NOTE: It takes the start's Z exactly (it can have half millimeters, e.g. a corner), instead of the
	//       rounded one of the plane hit
	const rawPoint = { ...cursorPoint, z: start.z };
	const axis = getMeasurementAxis({ from: start, to: rawPoint });

	if (snapPoint === null) return { axis, point: rawPoint };

	return { axis, point: { ...start, [axis]: snapPoint[axis] } };
}

// --- UTILS ---

type FindTargetPointParams = {
	isSnappingEnabled: boolean;
	scene: THREE.Scene;
	screen: ScreenContext;
};

// Snapped point or face of an object under the pointer, without any point over empty space
function findTargetPoint({ isSnappingEnabled, scene, screen }: FindTargetPointParams): Vector3 | null {
	const target = findPointerTarget({
		...screen,
		emptySpaceFallback: { type: "none" },
		excludeObjectIds: [],
		isSnappingEnabled,
		scene,
	});

	return target?.point ?? null;
}

// Corner, edge midpoint or edge point of an object under the pointer, without faces nor empty space
function findSnapPoint(screen: ScreenContext): Vector3 | null {
	return findPointerSnapTarget({ ...screen, excludeObjectIds: [] })?.point ?? null;
}

type FindZAxisPointerParams = {
	isSnappingEnabled: boolean;
	screen: ScreenContext;
	// In millimeters
	start: Vector3;
};

// Point of a Z measurement: the point of the Z line through the start closest to the pointer ray (like
// the end of a measuring tape). With snapping, a snap target (faces don't count) only sets the Z, and X
// and Y are the start's, so snapping never pulls the point off that line
function findZAxisPointer({
	isSnappingEnabled,
	screen,
	start,
}: FindZAxisPointerParams): FindMeasurePointerReturn {
	const snapPoint = isSnappingEnabled ? findSnapPoint(screen) : null;

	if (snapPoint !== null) return { axis: "z", point: { ...start, z: snapPoint.z } };

	const { ray } = createPointerRaycaster(screen);
	const offset = THREE.MathUtils.clamp(
		getDistanceAlongAxis({
			axisDirection: new THREE.Vector3(0, 0, 1),
			axisOrigin: new THREE.Vector3(...vectorToSceneUnits(start)),
			ray,
		}),
		-MAX_Z_OFFSET,
		MAX_Z_OFFSET,
	);

	return { axis: "z", point: { ...start, z: start.z + Math.round(sceneUnitsToMm(offset)) } };
}

// Vertical X-Y plane through the start, in scene units
function getStartPlane(startZ: number): THREE.Plane {
	return new THREE.Plane(new THREE.Vector3(0, 0, 1), -mmToSceneUnits(startZ));
}
