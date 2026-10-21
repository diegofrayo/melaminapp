import type { AxisAlignedBox, Vector3 } from "./types";

// Segment between two points of a box, in millimeters
export type BoxEdge = {
	end: Vector3;
	start: Vector3;
};

// Pairs of indexes of `getBoxVertices`: bottom face, top face and vertical edges
export const BOX_EDGE_INDEXES: [number, number][] = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 0],
	[4, 5],
	[5, 6],
	[6, 7],
	[7, 4],
	[0, 4],
	[1, 5],
	[2, 6],
	[3, 7],
];

// The 8 vertices of the box, always in the same order (bottom face, then top face), even when some
// of them are the same point (flat boxes). Use `getBoxCorners` to get each point once.
export function getBoxVertices({ min, max }: AxisAlignedBox): Vector3[] {
	return [
		{ x: min.x, y: min.y, z: min.z },
		{ x: max.x, y: min.y, z: min.z },
		{ x: max.x, y: min.y, z: max.z },
		{ x: min.x, y: min.y, z: max.z },
		{ x: min.x, y: max.y, z: min.z },
		{ x: max.x, y: max.y, z: min.z },
		{ x: max.x, y: max.y, z: max.z },
		{ x: min.x, y: max.y, z: max.z },
	];
}

// The distinct corners of the box. e.g. 8 for a board, 2 for a measuring tape (a box with no height
// nor depth)
export function getBoxCorners(box: AxisAlignedBox): Vector3[] {
	return uniquePoints(getBoxVertices(box));
}

// The distinct edges of the box with some length. e.g. 12 for a board, 1 for a measuring tape
export function getBoxEdges(box: AxisAlignedBox): BoxEdge[] {
	const vertices = getBoxVertices(box);
	const edgesByKey = new Map<string, BoxEdge>();

	BOX_EDGE_INDEXES.forEach(([startIndex, endIndex]) => {
		const start = vertices[startIndex];
		const end = vertices[endIndex];

		if (start === undefined || end === undefined || arePointsEqual(start, end)) return;

		const key = [toPointKey(start), toPointKey(end)].sort().join("|");

		if (!edgesByKey.has(key)) edgesByKey.set(key, { start, end });
	});

	return [...edgesByKey.values()];
}

export function getBoxEdgeMidpoints(box: AxisAlignedBox): Vector3[] {
	return uniquePoints(
		getBoxEdges(box).map(({ start, end }) => ({
			x: (start.x + end.x) / 2,
			y: (start.y + end.y) / 2,
			z: (start.z + end.z) / 2,
		})),
	);
}

type ClampOffsetAboveFloorParams = {
	// Box of the objects to move (e.g. the union box of the selection), before the move
	box: AxisAlignedBox;
	offset: Vector3;
};

// Raises the offset just enough to keep the bottom of the box on the floor (Y = 0) when the move
// would put part of it below it, like dragging the objects does
export function clampOffsetAboveFloor({ box, offset }: ClampOffsetAboveFloorParams): Vector3 {
	if (box.min.y + offset.y >= 0) return offset;

	// NOTE: `0 - y` instead of `-y`, which would be -0 for a box already on the floor
	return { ...offset, y: 0 - box.min.y };
}

// --- UTILS ---

function uniquePoints(points: Vector3[]): Vector3[] {
	const pointsByKey = new Map(points.map((point) => [toPointKey(point), point]));

	return [...pointsByKey.values()];
}

function arePointsEqual(pointA: Vector3, pointB: Vector3): boolean {
	return toPointKey(pointA) === toPointKey(pointB);
}

function toPointKey({ x, y, z }: Vector3): string {
	return `${x},${y},${z}`;
}
