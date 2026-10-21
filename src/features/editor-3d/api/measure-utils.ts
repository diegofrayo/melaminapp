import {
	computeMeasurement,
	type ComputeMeasurementReturn,
	type MeasurementAxis,
} from "../core/measurement";
import type { Vector3 } from "../core/types";
import type { Measurement } from "../store/interaction-store";

// Interaction state without a measurement nor a pointer, set when the "Medir" tool turns off
export const CLEARED_MEASURE_TOOL = { measureAxis: null, measurement: null, measurePointer: null };

type GetMeasurementResultParams = {
	axis: MeasurementAxis | null;
	measurement: Measurement | null;
	pointer: Vector3 | null;
};

// Result of the measurement in progress (see `computeMeasurement`). `null` without a measurement or
// without a pointer.
// NOTE: Both the commit and the preview use it (including its `guide`), so the guide line is created
//       exactly where the preview shows it
export function getMeasurementResult({
	axis,
	measurement,
	pointer,
}: GetMeasurementResultParams): ComputeMeasurementReturn | null {
	if (measurement === null || pointer === null) return null;

	return computeMeasurement({
		axis,
		pointer,
		start: measurement.start,
		typedDistance: measurement.typedDistance,
	});
}
