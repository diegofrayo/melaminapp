import type { AxisAlignedBox, Vector3 } from "./types";

const SPAWN_GAP_MM = 100;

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

type GetDuplicatePositionParams = {
	box: AxisAlignedBox;
	position: Vector3;
};

// Places a copy of an object right next to it, on its right side
export function getDuplicatePosition({ box, position }: GetDuplicatePositionParams): Vector3 {
	return { ...position, x: position.x + (box.max.x - box.min.x) + SPAWN_GAP_MM };
}
