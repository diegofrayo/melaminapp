import type { AxisAlignedBox, Vector3 } from "./types";

type GetAxisAlignedBoxParams = {
	position: Vector3;
	rotation: Vector3;
	size: Vector3;
};

export function getAxisAlignedBox({
	position,
	rotation,
	size,
}: GetAxisAlignedBoxParams): AxisAlignedBox {
	const rotatedSize = getRotatedSize({ size, rotation });

	return {
		min: {
			x: position.x - rotatedSize.x / 2,
			y: position.y - rotatedSize.y / 2,
			z: position.z - rotatedSize.z / 2,
		},
		max: {
			x: position.x + rotatedSize.x / 2,
			y: position.y + rotatedSize.y / 2,
			z: position.z + rotatedSize.z / 2,
		},
	};
}

type GetPositionFromCornerParams = {
	// The corner with the lowest x, y and z values (left, bottom, back)
	corner: Vector3;
	rotation: Vector3;
	size: Vector3;
};

// Returns the center position an object needs to have its min corner at the given point
export function getPositionFromCorner({ corner, rotation, size }: GetPositionFromCornerParams): Vector3 {
	const rotatedSize = getRotatedSize({ size, rotation });

	return {
		x: corner.x + rotatedSize.x / 2,
		y: corner.y + rotatedSize.y / 2,
		z: corner.z + rotatedSize.z / 2,
	};
}

// --- UTILS ---

type GetRotatedSizeParams = {
	rotation: Vector3;
	size: Vector3;
};

// NOTE: Boards only rotate in 90° steps, so every quarter turn around an axis
//       just swaps the other two dimensions. No trigonometry needed.
//       Three.js applies Euler rotations ("XYZ" order) to a vector as Z first, then Y, then X,
//       so the swaps must follow that same order.
function getRotatedSize({ size, rotation }: GetRotatedSizeParams): Vector3 {
	let { x, y, z } = size;

	if (isOddQuarterTurn(rotation.z)) [x, y] = [y, x];
	if (isOddQuarterTurn(rotation.y)) [x, z] = [z, x];
	if (isOddQuarterTurn(rotation.x)) [y, z] = [z, y];

	return { x, y, z };
}

function isOddQuarterTurn(degrees: number): boolean {
	return Math.abs(Math.round(degrees / 90)) % 2 === 1;
}
