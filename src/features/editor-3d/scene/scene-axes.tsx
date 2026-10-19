import { Line } from "@react-three/drei";
import { Color } from "three";

import { SCENE_BACKGROUND_COLOR } from "./scene-environment.constants";

// NOTE: Three.js units in the scene are meters
const AXIS_LINE_WIDTH = 1.5;

// NOTE: Each axis keeps its full color up to this distance from the origin and then fades into the background,
// reaching it at the end of the line. The end stays within the grid's fade distance (25 m) and matches the
// camera's maximum distance, so the lines disappear together with the grid instead of ending with a hard edge
const AXIS_SOLID_LENGTH = 5;
const AXIS_FADE_END = 20;

// NOTE: The horizontal axes lie 1 mm above the floor (y = 0.001), 2 mm above the grid (y = -0.001) and 1.5 mm
// above the invisible shadow floor (y = -0.0005), so they look like they are drawn on the floor at every zoom
// level. They are not exactly at y = 0 because that is the height of the bottom face of the objects resting on the
// floor: seen from below the floor, the coplanar lines would flicker across those faces. 1 mm up, the faces hide
// them from below, and from above they are hidden by the objects as before
const HORIZONTAL_AXIS_HEIGHT = 0.001;

const BACKGROUND_COLOR = new Color(SCENE_BACKGROUND_COLOR);

// NOTE: Colors requested by the user (they differ from the Three.js convention of X red, Y green, Z blue).
// The fade uses vertex colors that blend into the solid background instead of transparency, so the lines keep
// writing depth and are still hidden by objects. The lines skip tone mapping because the canvas tone-maps
// materials (ACES) but not the background clear color: tone-mapped, the end color would render darker than the
// background and the lines would end with a visible edge. This also shows the axis colors with their exact values
const AXES = [
	createAxis({
		color: "#ef4444",
		toPoint: (distance) => [distance, HORIZONTAL_AXIS_HEIGHT, 0],
		twoSided: true,
	}),
	createAxis({
		color: "#3b82f6",
		toPoint: (distance) => [0, distance, 0],
		twoSided: false,
	}),
	createAxis({
		color: "#22c55e",
		toPoint: (distance) => [0, HORIZONTAL_AXIS_HEIGHT, distance],
		twoSided: true,
	}),
];

// X (red, horizontal), Y (blue, vertical) and Z (green, horizontal) axes through the origin
function SceneAxes(): React.ReactElement {
	return (
		<>
			{AXES.map((axis) => (
				<Line
					key={axis.key}
					color="#ffffff"
					lineWidth={AXIS_LINE_WIDTH}
					points={axis.points}
					raycast={ignoreRaycast}
					toneMapped={false}
					vertexColors={axis.colors}
				/>
			))}
		</>
	);
}

export default SceneAxes;

// --- UTILS ---

type Point = [number, number, number];

type CreateAxisParams = {
	color: string;
	toPoint: (distance: number) => Point;
	twoSided: boolean;
};

type CreateAxisReturn = {
	colors: Color[];
	key: string;
	points: Point[];
};

// Builds the points and vertex colors of an axis: solid near the origin and faded into the background at the
// ends. Two-sided axes go through the origin in both directions; the vertical axis only goes up from the floor
function createAxis({ color, toPoint, twoSided }: CreateAxisParams): CreateAxisReturn {
	const axisColor = new Color(color);
	const positiveSide = [
		{ color: axisColor, distance: AXIS_SOLID_LENGTH },
		{ color: BACKGROUND_COLOR, distance: AXIS_FADE_END },
	];
	const negativeSide = positiveSide.map((stop) => ({ ...stop, distance: -stop.distance })).reverse();
	const stops = twoSided
		? [...negativeSide, ...positiveSide]
		: [{ color: axisColor, distance: 0 }, ...positiveSide];

	return {
		colors: stops.map((stop) => stop.color),
		key: color,
		points: stops.map((stop) => toPoint(stop.distance)),
	};
}

// NOTE: The axes are decoration only, so they must never be hit by pointer events or raycasts
function ignoreRaycast(): void {
	return undefined;
}
