import type * as THREE from "three";

import type { Axis } from "../../core/types";

// Normalized direction on the screen, in pixels (Y grows downwards, like `clientY`)
type ScreenDirection = {
	x: number;
	y: number;
};

export type AxisScreenDirections = Partial<Record<Axis, ScreenDirection>>;

// NOTE: Length (in scene units) of the segment projected to find the on-screen direction of an axis.
//       Short, so the perspective barely bends it, but long enough to stay precise.
const PROJECTED_SEGMENT_LENGTH = 0.01;

// NOTE: Axes that point (almost) straight at the camera have no usable direction on the screen
const MIN_PROJECTED_LENGTH_PX = 1e-6;

type GetAxisScreenDirectionsParams = {
	axes: Axis[];
	camera: THREE.Camera;

	// Point the axes go through, in scene units
	origin: THREE.Vector3;

	// Size of the canvas, in pixels
	viewport: { height: number; width: number };
};

// Returns the direction each axis follows on the screen at the given point, found by projecting a
// short segment along it. Axes that point at the camera are left out.
export function getAxisScreenDirections({
	axes,
	camera,
	origin,
	viewport,
}: GetAxisScreenDirectionsParams): AxisScreenDirections {
	const projectedOrigin = origin.clone().project(camera);

	return axes.reduce<AxisScreenDirections>((directions, axis) => {
		const projectedEnd = origin
			.clone()
			.setComponent(AXIS_INDEX[axis], origin.getComponent(AXIS_INDEX[axis]) + PROJECTED_SEGMENT_LENGTH)
			.project(camera);
		const x = ((projectedEnd.x - projectedOrigin.x) * viewport.width) / 2;
		const y = (-(projectedEnd.y - projectedOrigin.y) * viewport.height) / 2;
		const length = Math.hypot(x, y);

		if (length < MIN_PROJECTED_LENGTH_PX) return directions;

		return { ...directions, [axis]: { x: x / length, y: y / length } };
	}, {});
}

type PickCornerResizeAxisParams = {
	directions: AxisScreenDirections;

	// Pointer movement since the drag started, in pixels
	movement: { x: number; y: number };
};

// Returns the axis whose on-screen direction is the most aligned with the pointer movement, in either
// sense, or `null` when there is no movement or no axis to pick
export function pickCornerResizeAxis({ directions, movement }: PickCornerResizeAxisParams): Axis | null {
	let bestAxis: Axis | null = null;
	let bestAlignment = 0;

	(Object.keys(directions) as Axis[]).forEach((axis) => {
		const direction = directions[axis];

		if (direction === undefined) return;

		const alignment = Math.abs(direction.x * movement.x + direction.y * movement.y);

		if (alignment > bestAlignment) {
			bestAxis = axis;
			bestAlignment = alignment;
		}
	});

	return bestAxis;
}

// --- CONSTANTS ---

const AXIS_INDEX: Record<Axis, number> = { x: 0, y: 1, z: 2 };
