import type { MeasurementAxis } from "../core/measurement";
import type { Vector3 } from "../core/types";
import { useInteractionStore } from "../store/interaction-store";
import { CLEARED_CORNER_MOVE } from "./corner-move-utils";
import { CLEARED_MEASURE_TOOL, getMeasurementResult } from "./measure-utils";
import { objectCommands } from "./object-commands";
import { CLEARED_PLACEMENT } from "./placement-utils";

// "Medir" tool: click a start point (on an object), then a second one (or type a distance) to measure
// the distance between them along X or Y (decided from the raw cursor movement), or along Z while Shift is
// held, and create a guide line at the measured end and the start's Z (the second point of an X or Y
// measurement always takes it too): vertical for an X or Z measurement, horizontal along X for a Y
// measurement (see `computeMeasurement`). The tool stays active for another
// measurement. Only `completeMeasurement` changes the scene (and records a change in the history)
export const measureCommands = {
	// NOTE: The tool is mutually exclusive with box selection, the moving mode and the placement mode:
	//       turning it on turns them off (and cancels the corner move or the placement in progress, if
	//       any), and turning it off cancels the
	//       measurement in progress, if any
	setMeasureToolActive(isActive: boolean): void {
		useInteractionStore.setState({
			isMeasureToolActive: isActive,
			...CLEARED_MEASURE_TOOL,
			...(isActive
				? {
						isBoxSelectionActive: false,
						isMovingModeActive: false,
						selectionRectangle: null,
						...CLEARED_CORNER_MOVE,
						...CLEARED_PLACEMENT,
					}
				: {}),
		});
	},

	toggleMeasureTool(): void {
		measureCommands.setMeasureToolActive(!useInteractionStore.getState().isMeasureToolActive);
	},

	// The snapped point under the pointer (in millimeters), `null` when there is none, and the axis the
	// measurement in progress goes along (`null` to use the dominant one of the pointer)
	setMeasurePointer(measurePointer: Vector3 | null, measureAxis: MeasurementAxis | null = null): void {
		if (!useInteractionStore.getState().isMeasureToolActive) return;

		useInteractionStore.setState({ measureAxis, measurePointer });
	},

	// Starts a measurement at the point under the pointer. Does nothing without one
	startMeasurement(): void {
		const { isMeasureToolActive, measurePointer } = useInteractionStore.getState();

		if (!isMeasureToolActive || measurePointer === null) return;

		useInteractionStore.setState({
			measureAxis: null,
			measurement: { start: measurePointer, typedDistance: null },
		});
	},

	// In millimeters. `null` to measure up to the pointer again
	setMeasurementTypedDistance(typedDistance: number | null): void {
		const { measurement } = useInteractionStore.getState();

		if (measurement === null) return;

		useInteractionStore.setState({ measurement: { ...measurement, typedDistance } });
	},

	cancelMeasurement(): void {
		useInteractionStore.setState({ measureAxis: null, measurement: null });
	},

	// Creates the guide line of the measurement in progress (one undo step, the selection doesn't change)
	// and ends the measurement. Does nothing without a measurement, without a pointer or when the
	// distance is 0
	completeMeasurement(): void {
		const { measureAxis, measurePointer, measurement } = useInteractionStore.getState();
		const result = getMeasurementResult({ axis: measureAxis, measurement, pointer: measurePointer });

		if (result === null || result.distance === 0) return;

		objectCommands.addGuideLine(result.guide);
		useInteractionStore.setState({ measureAxis: null, measurement: null });
	},
};
