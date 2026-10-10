import { Html, Line } from "@react-three/drei";

import { InlineText } from "~/components/primitive";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import type { MeasuringTapeObject } from "./measuring-tape.types";

const TAPE_COLOR = "#f59e0b";
const SELECTED_TAPE_COLOR = "#0ea5e9";

// Sizes in millimeters
const END_TICK_SIZE_MM = 60;
const TICK_SIZE_MM = 20;

// NOTE: A line is too thin to be clicked, so an invisible box around it receives the pointer events
const HIT_AREA_SIZE_MM = 30;

// NOTE: Short tapes get a tick every 10 cm, long ones every 50 cm, so they don't get too crowded
const TICK_STEP_MM = 100;
const LONG_TAPE_TICK_STEP_MM = 500;
const LONG_TAPE_MIN_LENGTH_MM = 5000;

// A line with its length written next to it, used as a guide to measure distances in the scene
function MeasuringTape({
	object,
	isSelected,
}: SceneObjectComponentProps<MeasuringTapeObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const { length } = object.props;
	const color = isSelected ? SELECTED_TAPE_COLOR : TAPE_COLOR;
	const halfLength = mmToSceneUnits(length / 2);
	const ticks = getTicksSegments(length);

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
			<Html
				center
				position={[0, mmToSceneUnits(END_TICK_SIZE_MM / 2), 0]}
				style={{ pointerEvents: "none", transform: "translateY(-14px)" }}
				zIndexRange={[10, 0]}
			>
				<InlineText
					className="block rounded px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-neutral-900 tabular-nums"
					style={{ backgroundColor: color }}
				>
					{formatMillimeters(length)}
				</InlineText>
			</Html>
		</group>
	);
}

export default MeasuringTape;

// --- UTILS ---

// Pairs of points (in scene units) for the ticks: a long one at each end and short ones in between
function getTicksSegments(length: number): [number, number, number][] {
	const step = length >= LONG_TAPE_MIN_LENGTH_MM ? LONG_TAPE_TICK_STEP_MM : TICK_STEP_MM;
	const positions = [0];

	for (let position = step; position < length; position += step) positions.push(position);
	positions.push(length);

	return positions.flatMap((position) => {
		const x = mmToSceneUnits(position - length / 2);
		const isEnd = position === 0 || position === length;
		const halfSize = mmToSceneUnits((isEnd ? END_TICK_SIZE_MM : TICK_SIZE_MM) / 2);

		return [
			[x, -halfSize, 0],
			[x, halfSize, 0],
		];
	});
}

function formatMillimeters(value: number): string {
	return `${Math.round(value * 10) / 10} mm`;
}
