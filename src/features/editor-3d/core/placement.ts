import type { Axis, AxisAlignedBox, Vector3 } from "./types";

export const SPAWN_GAP_MM = 100;

type GetSpawnPositionParams = {
	existingBoxes: AxisAlignedBox[];
	size: Vector3;
};

// Places a new object resting on the floor, to the right of everything already in the scene
export function getSpawnPosition({ existingBoxes, size }: GetSpawnPositionParams): Vector3 {
	const rightmostEdge = existingBoxes.reduce(
		(result, box) => Math.max(result, box.max.x),
		Number.NEGATIVE_INFINITY,
	);
	const x = existingBoxes.length === 0 ? 0 : rightmostEdge + SPAWN_GAP_MM + size.x / 2;

	return { x, y: size.y / 2, z: 0 };
}

// Point of a surface where a new object is inserted (e.g. the floor or the face of an object), in
// millimeters, and the axis-aligned direction the surface faces
export type InsertionTarget = {
	normal: { axis: Axis; direction: 1 | -1 };
	point: Vector3;
};

type GetInsertionPositionParams = {
	// Size of the object along the world axes, after its rotation
	size: Vector3;
	target: InsertionTarget;
};

// Places a new object centered on the target point, resting against its surface. e.g. on the floor
// or on top of an object it stands on it, and on the side of an object it's next to that side.
export function getInsertionPosition({ size, target }: GetInsertionPositionParams): Vector3 {
	const { axis, direction } = target.normal;
	const position = { ...target.point, [axis]: target.point[axis] + (direction * size[axis]) / 2 };

	// NOTE: An object inserted next to the side of another one could sink below the floor
	return { ...position, y: Math.max(position.y, size.y / 2) };
}
