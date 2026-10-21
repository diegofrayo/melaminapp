import { useMemo } from "react";
import { Html, Line } from "@react-three/drei";

import { InlineText } from "~/components/primitive";

import {
	useIsMeasureToolActive,
	useMeasurement,
	useMeasurementResult,
	useMeasurePointer,
	type MeasurementResult,
} from "../../api";
import type { Vector3 } from "../../core/types";
import { formatMeasurementDistance, vectorToSceneUnits } from "../../core/units";
import {
	GUIDE_LINE_DASH_SIZE,
	GUIDE_LINE_ELEVATION_MM,
	GUIDE_LINE_GAP_SIZE,
	GUIDE_LINE_HALF_LENGTH_MM,
} from "../../objects/guide-line/guide-line.constants";
import MarkerPoints from "../corner-move/marker-points";
import {
	MEASURE_COLOR,
	MEASURE_LABEL_OFFSET,
	MEASURE_MARKER_BORDER_COLOR,
	MEASURE_MARKER_BORDER_PX,
	MEASURE_MARKER_SIZE_PX,
} from "./measure.constants";

// "Medir" tool: a marker on the point a click would pick (the snapped point under the pointer) and,
// during a measurement, a line from the start to the measured end, the guide line a click (or Enter)
// would create, and the measured distance next to the cursor. Everything is drawn on top and is ignored
// by the raycasts, so it never blocks clicks or snapping
function MeasurePreview(): React.ReactElement | null {
	// --- HOOKS ---
	const isMeasureToolActive = useIsMeasureToolActive();
	const pointer = useMeasurePointer();
	const measurement = useMeasurement();
	const result = useMeasurementResult();

	// --- COMPUTED STATES ---
	const start = measurement?.start ?? null;
	const markerPoints = useMemo(
		() => [start, pointer].filter((point): point is Vector3 => point !== null),
		[pointer, start],
	);
	const isMeasuring = start !== null && pointer !== null && result !== null;

	if (!isMeasureToolActive) return null;

	return (
		<group>
			<MarkerPoints
				color={MEASURE_MARKER_BORDER_COLOR}
				points={markerPoints}
				renderOrder={13}
				size={MEASURE_MARKER_SIZE_PX + MEASURE_MARKER_BORDER_PX}
			/>
			<MarkerPoints
				color={MEASURE_COLOR}
				points={markerPoints}
				renderOrder={14}
				size={MEASURE_MARKER_SIZE_PX}
			/>
			{isMeasuring && (
				<MeasurementLines
					pointer={pointer}
					result={result}
					start={start}
				/>
			)}
		</group>
	);
}

export default MeasurePreview;

// --- COMPONENTS ---

type MeasurementLinesProps = {
	// In millimeters
	pointer: Vector3;
	result: MeasurementResult;
	start: Vector3;
};

function MeasurementLines({ pointer, result, start }: MeasurementLinesProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const guideLinePoints = getGuideLinePoints(result);
	const measuredLinePoints = [vectorToSceneUnits(start), vectorToSceneUnits(result.end)];

	return (
		<group>
			<Line
				color={MEASURE_COLOR}
				depthTest={false}
				lineWidth={2}
				points={measuredLinePoints}
				raycast={ignoreRaycast}
				renderOrder={10}
			/>
			<Line
				color={MEASURE_COLOR}
				dashSize={GUIDE_LINE_DASH_SIZE}
				dashed
				depthTest={false}
				gapSize={GUIDE_LINE_GAP_SIZE}
				lineWidth={1.5}
				points={guideLinePoints}
				raycast={ignoreRaycast}
				renderOrder={10}
			/>
			<Html
				position={vectorToSceneUnits(pointer)}
				style={{ pointerEvents: "none", transform: MEASURE_LABEL_OFFSET }}
				zIndexRange={[20, 10]}
			>
				<InlineText className="block rounded bg-neutral-900/85 px-1.5 py-0.5 text-xs whitespace-nowrap text-white tabular-nums">
					{formatMeasurementDistance(result.distance)}
				</InlineText>
			</Html>
		</group>
	);
}

// --- UTILS ---

// The guide line `completeMeasurement` would create: perpendicular to the measured axis, through the
// measured end, on the floor
function getGuideLinePoints(result: MeasurementResult): [number, number, number][] {
	const { axis, end } = result;
	const center = { x: end.x, y: GUIDE_LINE_ELEVATION_MM, z: end.z };
	const offset =
		axis === "x" ? { x: 0, z: GUIDE_LINE_HALF_LENGTH_MM } : { x: GUIDE_LINE_HALF_LENGTH_MM, z: 0 };

	return [
		vectorToSceneUnits({ ...center, x: center.x - offset.x, z: center.z - offset.z }),
		vectorToSceneUnits({ ...center, x: center.x + offset.x, z: center.z + offset.z }),
	];
}

function ignoreRaycast(): void {
	// NOTE: The preview must never be hit, so it doesn't block the raycasts of the pointer
}
