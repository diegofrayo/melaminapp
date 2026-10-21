import * as THREE from "three";

import { getMeasurementAxis, type MeasurementAxis } from "../../core/measurement";
import type { Vector3 } from "../../core/types";
import { mmToSceneUnits } from "../../core/units";
import { findPointerPlanePoint, findPointerTarget } from "../point-snapping/find-pointer-target";
import type { ScreenContext } from "../point-snapping/screen-distance";

type FindMeasurePointerParams = ScreenContext & {
	isSnappingEnabled: boolean;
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
//   a snap target or face only sets the coordinate along that axis and the other ones are the start's,
//   so snapping can never change the axis nor pull the point sideways or to another depth. Without a
//   target, or with snapping disabled (Alt), it's the raw cursor point on that plane.
//   When that plane gives no point (seen almost edge-on, or hit too far away), the axis is the dominant
//   one of the snapped point, which takes the start's Z (and nothing without a target)
export function findMeasurePointer({
	isSnappingEnabled,
	scene,
	start,
	...screen
}: FindMeasurePointerParams): FindMeasurePointerReturn {
	if (start === null) {
		return { axis: null, point: findTargetPoint({ isSnappingEnabled, scene, screen }) };
	}

	const cursorPoint = findPointerPlanePoint({ ...screen, plane: getStartPlane(start.z) });

	if (cursorPoint === null) {
		const targetPoint = findTargetPoint({ isSnappingEnabled, scene, screen });

		return { axis: null, point: targetPoint === null ? null : { ...targetPoint, z: start.z } };
	}

	// NOTE: It takes the start's Z exactly (it can have half millimeters, e.g. a corner), instead of the
	//       rounded one of the plane hit
	const rawPoint = { ...cursorPoint, z: start.z };
	const axis = getMeasurementAxis({ from: start, to: rawPoint });
	const targetPoint = isSnappingEnabled ? findTargetPoint({ isSnappingEnabled, scene, screen }) : null;

	if (targetPoint === null) return { axis, point: rawPoint };

	return { axis, point: { ...start, [axis]: targetPoint[axis] } };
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

// Vertical X-Y plane through the start, in scene units
function getStartPlane(startZ: number): THREE.Plane {
	return new THREE.Plane(new THREE.Vector3(0, 0, 1), -mmToSceneUnits(startZ));
}
