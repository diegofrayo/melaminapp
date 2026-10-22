import type { Axis, Vector3 } from "./types";

// Rotation (in degrees) that points the local +X axis of a measuring tape (its 0 → length direction)
// toward each world direction. The tape is a line along its local X, and objects only rotate in 90°
// steps, so a tape can only run along a world axis
const TAPE_ROTATIONS: Record<Axis, Record<1 | -1, Vector3>> = {
	x: { [1]: { x: 0, y: 0, z: 0 }, [-1]: { x: 0, y: 180, z: 0 } },
	y: { [1]: { x: 0, y: 0, z: 90 }, [-1]: { x: 0, y: 0, z: 270 } },
	// NOTE: A quarter turn around Y takes the local +X to the world -Z
	z: { [1]: { x: 0, y: 270, z: 0 }, [-1]: { x: 0, y: 90, z: 0 } },
};

export type ComputeTapePlacementParams = {
	// Axis the tape goes along from the start
	axis: Axis;
	// In millimeters: the point the end follows (only its coordinate along `axis` counts)
	pointer: Vector3;
	// In millimeters
	start: Vector3;
	// Length typed by the user (in millimeters), used instead of the one to the pointer. `null` when
	// nothing (or nothing valid) was typed
	typedLength: number | null;
};

export type ComputeTapePlacementReturn = {
	axis: Axis;
	// In millimeters: the start moved by the length along the axis, toward the pointer
	end: Vector3;
	// In millimeters: `typedLength` when it's not `null`, otherwise the distance from the start to the
	// pointer along the axis (after the floor clamp)
	length: number;
	// In millimeters: center of the tape (the object's position)
	position: Vector3;
	// The tape's 0 is at the start and its length at the end
	rotation: Vector3;
};

// Measuring tape from a start point to an end along a single world axis (X, Y or Z), never diagonal
export function computeTapePlacement({
	axis,
	pointer,
	start,
	typedLength,
}: ComputeTapePlacementParams): ComputeTapePlacementReturn {
	const delta = pointer[axis] - start[axis];
	const direction = delta < 0 ? -1 : 1;
	const requestedLength = typedLength ?? Math.abs(delta);
	// NOTE: The end never goes below the floor (only possible with a typed length), like the "Medir" tool
	const length =
		axis === "y" && direction === -1 ? Math.min(requestedLength, Math.max(start.y, 0)) : requestedLength;
	const end = { ...start, [axis]: start[axis] + direction * length };
	const position = {
		x: (start.x + end.x) / 2,
		y: (start.y + end.y) / 2,
		z: (start.z + end.z) / 2,
	};

	return { axis, end, length, position, rotation: TAPE_ROTATIONS[axis][direction] };
}
