import type { Vector3 } from "./types";

// Floor axis a measurement of the "Medir" tool goes along
export type MeasurementAxis = "x" | "z";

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
	// Dominant floor axis of `pointer - start`. A tie goes to "x"
	axis: MeasurementAxis;
	// Toward the pointer on that axis. 1 when the pointer is on the start
	direction: 1 | -1;
	// In millimeters: `typedDistance` when it's not `null`, otherwise the distance from the start to the
	// pointer along that axis
	distance: number;
	// In millimeters: the start moved by the distance on that axis, toward the pointer (same y as the
	// start)
	end: Vector3;
};

// Measurement of the "Medir" tool on the floor plane: only the dominant axis (X or Z) counts, so the
// measured distance is always parallel to one of them
export function computeMeasurement({
	pointer,
	start,
	typedDistance,
}: ComputeMeasurementParams): ComputeMeasurementReturn {
	const deltaX = pointer.x - start.x;
	const deltaZ = pointer.z - start.z;
	const axis: MeasurementAxis = Math.abs(deltaZ) > Math.abs(deltaX) ? "z" : "x";
	const delta = axis === "x" ? deltaX : deltaZ;
	const direction = delta < 0 ? -1 : 1;
	const distance = typedDistance ?? Math.abs(delta);

	return { axis, direction, distance, end: { ...start, [axis]: start[axis] + direction * distance } };
}
