import { Line } from "@react-three/drei";

// NOTE: Three.js units in the scene are meters
const HORIZONTAL_AXIS_HALF_LENGTH = 25;
const VERTICAL_AXIS_LENGTH = 25;
const AXIS_LINE_WIDTH = 1.5;

// NOTE: The horizontal axes are lifted slightly above the grid (y = -0.001) to avoid flickering with it
const HORIZONTAL_AXIS_HEIGHT = 0.002;

// NOTE: Colors requested by the user (they differ from the Three.js convention of X red, Y green, Z blue)
const AXES = [
	{
		color: "#ef4444",
		points: [
			[-HORIZONTAL_AXIS_HALF_LENGTH, HORIZONTAL_AXIS_HEIGHT, 0],
			[HORIZONTAL_AXIS_HALF_LENGTH, HORIZONTAL_AXIS_HEIGHT, 0],
		],
	},
	{
		color: "#3b82f6",
		points: [
			[0, 0, 0],
			[0, VERTICAL_AXIS_LENGTH, 0],
		],
	},
	{
		color: "#22c55e",
		points: [
			[0, HORIZONTAL_AXIS_HEIGHT, -HORIZONTAL_AXIS_HALF_LENGTH],
			[0, HORIZONTAL_AXIS_HEIGHT, HORIZONTAL_AXIS_HALF_LENGTH],
		],
	},
] satisfies { color: string; points: [number, number, number][] }[];

// X (red, horizontal), Y (blue, vertical) and Z (green, horizontal) axes through the origin
function SceneAxes(): React.ReactElement {
	return (
		<>
			{AXES.map((axis) => (
				<Line
					key={axis.color}
					color={axis.color}
					lineWidth={AXIS_LINE_WIDTH}
					points={axis.points}
					raycast={ignoreRaycast}
				/>
			))}
		</>
	);
}

export default SceneAxes;

// --- UTILS ---

// NOTE: The axes are decoration only, so they must never be hit by pointer events or raycasts
function ignoreRaycast(): void {
	return undefined;
}
