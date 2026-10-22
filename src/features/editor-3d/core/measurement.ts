import type { Vector3 } from "./types";

// Axis a measurement of the "Medir" tool goes along: X (width), Y (height) or Z (depth, only while Shift
// is held, see `findMeasurePointer`)
export type MeasurementAxis = "x" | "y" | "z";

// Guide line a measurement creates: the axis it runs along and a point of it
export type MeasurementGuide = {
	// "x": horizontal, infinite along X. "y": vertical, from the floor up
	axis: "x" | "y";
	// Created by a Z measurement: objects snap to its Z instead of its X (see `GuideLineProps`)
	isDepthGuide: boolean;
	// In millimeters
	position: Vector3;
};

export type ComputeMeasurementParams = {
	// Axis to measure along, decided from the raw cursor movement (see `findMeasurePointer`). `null` to
	// use the dominant axis of `pointer - start` (see `getMeasurementAxis`)
	axis: MeasurementAxis | null;
	// In millimeters
	pointer: Vector3;
	// In millimeters
	start: Vector3;
	// Distance typed by the user (in millimeters), used instead of the one to the pointer. `null` when
	// nothing (or nothing valid) was typed
	typedDistance: number | null;
};

export type ComputeMeasurementReturn = {
	// The given `axis`, or the dominant one of `pointer - start` when it's `null`
	axis: MeasurementAxis;
	// Toward the pointer on that axis. 1 when the pointer is on the start
	direction: 1 | -1;
	// In millimeters: `typedDistance` when it's not `null`, otherwise the distance from the start to the
	// pointer along that axis (after the floor clamp)
	distance: number;
	// In millimeters: the start moved by the distance on that axis, toward the pointer (the other
	// coordinates are the start's)
	end: Vector3;
	// Guide line the measurement creates, at the measured end (and the start's Z for an X or Y measurement,
	// whatever the pointer's Z)
	guide: MeasurementGuide;
};

// Measurement of the "Medir" tool: only one axis counts, so the measured distance is always along X, Y or
// Z (Z only when it's the given `axis`, the dominant axis is never Z), never diagonal
export function computeMeasurement({
	axis: givenAxis,
	pointer,
	start,
	typedDistance,
}: ComputeMeasurementParams): ComputeMeasurementReturn {
	const axis = givenAxis ?? getMeasurementAxis({ from: start, to: pointer });
	const delta = pointer[axis] - start[axis];
	const direction = delta < 0 ? -1 : 1;
	const requestedDistance = typedDistance ?? Math.abs(delta);
	// NOTE: The end never goes below the floor: a downward Y measurement longer than the height of the
	//       start (only possible with a typed distance) is clamped to y = 0, like the corner move
	const distance =
		axis === "y" && direction === -1
			? Math.min(requestedDistance, Math.max(start.y, 0))
			: requestedDistance;
	const end = { ...start, [axis]: start[axis] + direction * distance };

	return { axis, direction, distance, end, guide: getMeasurementGuide({ axis, end, start }) };
}

type GetMeasurementAxisParams = {
	// In millimeters
	from: Vector3;
	// In millimeters
	to: Vector3;
};

// Dominant axis of `to - from` between X and Y (Z is ignored). A tie goes to "x"
export function getMeasurementAxis({ from, to }: GetMeasurementAxisParams): "x" | "y" {
	return Math.abs(to.y - from.y) > Math.abs(to.x - from.x) ? "y" : "x";
}

// --- UTILS ---

type GetMeasurementGuideParams = {
	axis: MeasurementAxis;
	end: Vector3;
	start: Vector3;
};

// An X measurement creates a vertical guide (from the floor up) at the end's X; a Y measurement, a
// horizontal guide along X at the end's height. Both at the start's Z, so the guide's depth never
// depends on the pointer. A Z measurement creates a vertical guide at the start's X and the end's Z
function getMeasurementGuide({ axis, end, start }: GetMeasurementGuideParams): MeasurementGuide {
	if (axis === "x") return { axis: "y", isDepthGuide: false, position: { x: end.x, y: 0, z: start.z } };

	if (axis === "z") return { axis: "y", isDepthGuide: true, position: { x: start.x, y: 0, z: end.z } };

	return { axis: "x", isDepthGuide: false, position: { x: end.x, y: end.y, z: start.z } };
}
