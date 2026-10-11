import { Html, Line } from "@react-three/drei";

import cn from "@diegofrayo-pkg/cn";

import { InlineText } from "~/components/primitive";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import type { MeasuringTapeObject } from "./measuring-tape.types";

const TAPE_COLOR = "#f59e0b";
const SELECTED_TAPE_COLOR = "#0ea5e9";

// Sizes in millimeters
const END_TICK_SIZE_MM = 60;
const LABEL_TICK_SIZE_MM = 40;
const TICK_SIZE_MM = 20;

// NOTE: A line is too thin to be clicked, so an invisible box around it receives the pointer events
const HIT_AREA_SIZE_MM = 30;

// NOTE: Short tapes get a tick every 10 cm, long ones every 50 cm, so they don't get too crowded
const TICK_STEP_MM = 100;
const LONG_TAPE_TICK_STEP_MM = 500;
const LONG_TAPE_MIN_LENGTH_MM = 5000;

// A line with its length written at its end, used as a guide to measure distances in the scene.
// Labels with the partial distances are shown along it, every `labelsInterval` percent of its length.
function MeasuringTape({
	object,
	isSelected,
}: SceneObjectComponentProps<MeasuringTapeObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { labelsInterval, length } = object.props;
	const color = isSelected ? SELECTED_TAPE_COLOR : TAPE_COLOR;
	const halfLength = mmToSceneUnits(length / 2);
	const labelsPositions = getLabelsPositions({ labelsInterval, length });
	const ticks = getTicksSegments({ labelsPositions, length });

	return (
		<group>
			<mesh>
				<boxGeometry
					args={[
						mmToSceneUnits(length),
						mmToSceneUnits(HIT_AREA_SIZE_MM),
						mmToSceneUnits(HIT_AREA_SIZE_MM),
					]}
				/>
				<meshBasicMaterial
					depthWrite={false}
					opacity={0}
					transparent
				/>
			</mesh>
			<Line
				color={color}
				lineWidth={isSelected ? 3 : 2}
				points={[
					[-halfLength, 0, 0],
					[halfLength, 0, 0],
				]}
			/>
			<Line
				color={color}
				lineWidth={1.5}
				points={ticks}
				segments
			/>
			{labelsPositions.map((position) => (
				<TapeLabel
					key={position}
					color={color}
					isEnd={position === length}
					position={position}
					x={mmToSceneUnits(position - length / 2)}
				/>
			))}
		</group>
	);
}

export default MeasuringTape;

// --- COMPONENTS ---

type TapeLabelProps = {
	color: string;
	isEnd: boolean;
	position: number;
	x: number;
};

// Distance (in millimeters) from the start of the tape, written above it
function TapeLabel({ color, isEnd, position, x }: TapeLabelProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		label: cn(
			"block rounded px-1.5 py-0.5 whitespace-nowrap text-neutral-900 tabular-nums",
			isEnd ? "text-[11px] font-semibold" : "border bg-white/90 text-[10px] font-medium",
		),
	};
	const style = isEnd ? { backgroundColor: color } : { borderColor: color };

	return (
		<Html
			center
			position={[x, mmToSceneUnits(END_TICK_SIZE_MM / 2), 0]}
			style={{ pointerEvents: "none", transform: "translateY(-14px)" }}
			zIndexRange={[10, 0]}
		>
			<InlineText
				className={classes.label}
				style={style}
			>
				{formatMillimeters(position)}
			</InlineText>
		</Html>
	);
}

// --- UTILS ---

type GetLabelsPositionsParams = {
	labelsInterval: number;
	length: number;
};

// Distances (in millimeters) from the start of the tape where a label is shown. The last one is
// always its end, so the whole length is shown even if the interval doesn't divide it exactly.
function getLabelsPositions({ labelsInterval, length }: GetLabelsPositionsParams): number[] {
	const positions = [];

	// NOTE: Iterates over integer percentages to avoid floating point errors when adding the steps
	for (let percentage = labelsInterval; percentage < 100; percentage += labelsInterval) {
		positions.push((length * percentage) / 100);
	}
	positions.push(length);

	return positions;
}

type GetTicksSegmentsParams = {
	labelsPositions: number[];
	length: number;
};

// Pairs of points (in scene units) for the ticks: a long one at each end, a medium one under each
// label and short ones in between
function getTicksSegments({
	labelsPositions,
	length,
}: GetTicksSegmentsParams): [number, number, number][] {
	const step = length >= LONG_TAPE_MIN_LENGTH_MM ? LONG_TAPE_TICK_STEP_MM : TICK_STEP_MM;
	const positions = [0];

	for (let position = step; position < length; position += step) positions.push(position);
	positions.push(...labelsPositions);

	return positions.flatMap((position) => {
		const x = mmToSceneUnits(position - length / 2);
		const halfSize = mmToSceneUnits(getTickSize({ labelsPositions, length, position }) / 2);

		return [
			[x, -halfSize, 0],
			[x, halfSize, 0],
		];
	});
}

type GetTickSizeParams = {
	labelsPositions: number[];
	length: number;
	position: number;
};

function getTickSize({ labelsPositions, length, position }: GetTickSizeParams): number {
	if (position === 0 || position === length) return END_TICK_SIZE_MM;
	if (labelsPositions.includes(position)) return LABEL_TICK_SIZE_MM;

	return TICK_SIZE_MM;
}

function formatMillimeters(value: number): string {
	return `${Math.round(value * 10) / 10} mm`;
}
