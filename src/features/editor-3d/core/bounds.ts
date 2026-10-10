import type { Axis, AxisAlignedBox, Vector3 } from "./types";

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

// Smallest box that contains all the given boxes
export function getUnionBox(boxes: AxisAlignedBox[]): AxisAlignedBox {
	return boxes.reduce((union, box) => ({
		min: {
			x: Math.min(union.min.x, box.min.x),
			y: Math.min(union.min.y, box.min.y),
			z: Math.min(union.min.z, box.min.z),
		},
		max: {
			x: Math.max(union.max.x, box.max.x),
			y: Math.max(union.max.y, box.max.y),
			z: Math.max(union.max.z, box.max.z),
		},
	}));
}

export function translateBox(box: AxisAlignedBox, offset: Vector3): AxisAlignedBox {
	return {
		min: { x: box.min.x + offset.x, y: box.min.y + offset.y, z: box.min.z + offset.z },
		max: { x: box.max.x + offset.x, y: box.max.y + offset.y, z: box.max.z + offset.z },
	};
}

type GetRotatedSizeParams = {
	rotation: Vector3;
	size: Vector3;
};

export function getRotatedSize({ size, rotation }: GetRotatedSizeParams): Vector3 {
	const axisMapping = getAxisMapping(rotation);

	return { x: size[axisMapping.x], y: size[axisMapping.y], z: size[axisMapping.z] };
}

// Returns, for every world axis, the local axis of the object that ends up aligned with it.
// e.g. a sheet standing up has its height (local y) on the world y axis. After a 90° turn around x,
// its height lies on the world z axis, so the mapping returns { x: "x", y: "z", z: "y" }.
//
// NOTE: Boards only rotate in 90° steps, so every quarter turn around an axis just swaps the other
//       two axes. No trigonometry needed. Three.js applies Euler rotations ("XYZ" order) to a vector
//       as Z first, then Y, then X, so the swaps must follow that same order.
export function getAxisMapping(rotation: Vector3): Record<Axis, Axis> {
	let { x, y, z }: Record<Axis, Axis> = { x: "x", y: "y", z: "z" };

	if (isOddQuarterTurn(rotation.z)) [x, y] = [y, x];
	if (isOddQuarterTurn(rotation.y)) [x, z] = [z, x];
	if (isOddQuarterTurn(rotation.x)) [y, z] = [z, y];

	return { x, y, z };
}

// --- UTILS ---

function isOddQuarterTurn(degrees: number): boolean {
	return Math.abs(Math.round(degrees / 90)) % 2 === 1;
}
