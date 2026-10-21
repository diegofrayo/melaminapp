import type { Vector3 } from "./types";

// Axis a measurement of the "Medir" tool goes along: X (width) or Y (height), never Z
export type MeasurementAxis = "x" | "y";

// Guide line a measurement creates: the axis it runs along and a point of it
export type MeasurementGuide = {
	// "x": horizontal, infinite along X. "y": vertical, from the floor up
	axis: "x" | "y";
	// In millimeters
	position: Vector3;
};

export type ComputeMeasurementParams = {
	// In millimeters
	pointer: Vector3;
	// In millimeters
	start: Vector3;
	// Distance typed by the user (in millimeters), used instead of the one to the pointer. `null` when
	// nothing (or nothing valid) was typed
	typedDistance: number | null;
};

export type ComputeMeasurementReturn = {
	// Dominant axis of `pointer - start` between X and Y (Z is ignored). A tie goes to "x"
	axis: MeasurementAxis;
	// Toward the pointer on that axis. 1 when the pointer is on the start
	direction: 1 | -1;
	// In millimeters: `typedDistance` when it's not `null`, otherwise the distance from the start to the
	// pointer along that axis (after the floor clamp)
	distance: number;
	// In millimeters: the start moved by the distance on that axis, toward the pointer (the other
	// coordinates are the start's)
	end: Vector3;
	// Guide line the measurement creates, at the measured end and the start's Z (whatever the pointer's Z)
	guide: MeasurementGuide;
};

// Measurement of the "Medir" tool: only the dominant axis between X and Y counts, so the measured
// distance is always horizontal (along X) or vertical, never along Z nor diagonal
export function computeMeasurement({
	pointer,
	start,
	typedDistance,
}: ComputeMeasurementParams): ComputeMeasurementReturn {
	const deltaX = pointer.x - start.x;
	const deltaY = pointer.y - start.y;
	const axis: MeasurementAxis = Math.abs(deltaY) > Math.abs(deltaX) ? "y" : "x";
	const delta = axis === "x" ? deltaX : deltaY;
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

// --- UTILS ---

type GetMeasurementGuideParams = {
	axis: MeasurementAxis;
	end: Vector3;
	start: Vector3;
};

// An X measurement creates a vertical guide (from the floor up) at the end's X; a Y measurement, a
// horizontal guide along X at the end's height. Both at the start's Z, so the guide's depth never
// depends on the pointer
function getMeasurementGuide({ axis, end, start }: GetMeasurementGuideParams): MeasurementGuide {
	if (axis === "x") return { axis: "y", position: { x: end.x, y: 0, z: start.z } };

	return { axis: "x", position: { x: end.x, y: end.y, z: start.z } };
}
