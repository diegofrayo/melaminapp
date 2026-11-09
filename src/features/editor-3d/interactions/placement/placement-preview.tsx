import { useMemo } from "react";
import { Html, Line } from "@react-three/drei";

import { InlineText } from "~/components/primitive";

import { usePlacement, usePlacementResult, type PlacementResult } from "../../api";
import { BOX_EDGE_INDEXES, getBoxVertices } from "../../core/box-anchors";
import type { AxisAlignedBox, Vector3 } from "../../core/types";
import { formatMeasurementDistance, vectorToSceneUnits } from "../../core/units";
import MarkerPoints from "../corner-move/marker-points";
import {
	PLACEMENT_COLOR,
	PLACEMENT_LABEL_OFFSET,
	PLACEMENT_MARKER_BORDER_COLOR,
	PLACEMENT_MARKER_BORDER_PX,
	PLACEMENT_MARKER_SIZE_PX,
} from "./placement.constants";

// Placement mode: a marker on the point a click would pick and the dashed outline of the object or the
// whole preset a click would insert there. For a measuring tape, a marker on its start and, once it has one, the line of the
// tape a click (or Enter) would create and its length next to the cursor. Everything is drawn on top and
// is ignored by the raycasts, so it never blocks clicks or snapping
function PlacementPreview(): React.ReactElement | null {
	// --- HOOKS ---
	const placement = usePlacement();
	const result = usePlacementResult();

	// --- COMPUTED STATES ---
	const start = placement?.start ?? null;
	const markerPoints = useMemo(() => getMarkerPoints({ result, start }), [result, start]);
	const ghostBox = result?.kind === "object" || result?.kind === "preset" ? result.box : null;

	if (placement === null) return null;

	return (
		<group>
			<MarkerPoints
				color={PLACEMENT_MARKER_BORDER_COLOR}
				points={markerPoints}
				renderOrder={13}
				size={PLACEMENT_MARKER_SIZE_PX + PLACEMENT_MARKER_BORDER_PX}
			/>
			<MarkerPoints
				color={PLACEMENT_COLOR}
				points={markerPoints}
				renderOrder={14}
				size={PLACEMENT_MARKER_SIZE_PX}
			/>
			{ghostBox !== null && <GhostBox box={ghostBox} />}
			{result?.kind === "tape" && <TapeLine result={result} />}
		</group>
	);
}

export default PlacementPreview;

// --- COMPONENTS ---

type GhostBoxProps = {
	box: AxisAlignedBox;
};

function GhostBox({ box }: GhostBoxProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const vertices = getBoxVertices(box).map(vectorToSceneUnits);
	const edges = BOX_EDGE_INDEXES.flatMap(([from, to]) => [vertices[from], vertices[to]]).filter(
		(vertex) => vertex !== undefined,
	);

	return (
		<Line
			color={PLACEMENT_COLOR}
			dashSize={0.02}
			dashed
			depthTest={false}
			gapSize={0.012}
			lineWidth={2}
			points={edges}
			raycast={ignoreRaycast}
			renderOrder={10}
			segments
		/>
	);
}

type TapeLineProps = {
	result: Extract<PlacementResult, { kind: "tape" }>;
};

function TapeLine({ result }: TapeLineProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { start, tape } = result;
	const points = [vectorToSceneUnits(start), vectorToSceneUnits(tape.end)];

	return (
		<group>
			<Line
				color={PLACEMENT_COLOR}
				depthTest={false}
				lineWidth={2}
				points={points}
				raycast={ignoreRaycast}
				renderOrder={10}
			/>
			<Html
				position={vectorToSceneUnits(tape.end)}
				style={{ pointerEvents: "none", transform: PLACEMENT_LABEL_OFFSET }}
				zIndexRange={[20, 10]}
			>
				<InlineText className="block rounded bg-neutral-900/85 px-1.5 py-0.5 text-xs whitespace-nowrap text-white tabular-nums">
					{formatMeasurementDistance(tape.length)}
				</InlineText>
			</Html>
		</group>
	);
}

// --- UTILS ---

type GetMarkerPointsParams = {
	result: PlacementResult | null;
	// In millimeters: the start of a measuring tape, once picked
	start: Vector3 | null;
};

// In millimeters: the point a click would pick (the target of an object, the start or the end of a tape)
// and the start of the tape, once picked
function getMarkerPoints({ result, start }: GetMarkerPointsParams): Vector3[] {
	const startPoints = start === null ? [] : [start];

	if (result === null) return startPoints;
	if (result.kind === "object" || result.kind === "preset") return [result.target.point];
	if (result.kind === "tape-start") return [result.point];

	return [...startPoints, result.tape.end];
}

function ignoreRaycast(): void {
	// NOTE: The preview must never be hit, so it doesn't block the raycasts of the pointer
}
