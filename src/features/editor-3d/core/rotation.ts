import type { Axis, Vector3 } from "./types";

const QUARTER_TURN_DEGREES = 90;

type RotateQuarterTurnParams = {
	axis: Axis;
	direction: 1 | -1;
	rotation: Vector3;
};

export function rotateQuarterTurn({ axis, direction, rotation }: RotateQuarterTurnParams): Vector3 {
	return { ...rotation, [axis]: normalizeDegrees(rotation[axis] + QUARTER_TURN_DEGREES * direction) };
}

// --- UTILS ---

function normalizeDegrees(degrees: number): number {
	return ((degrees % 360) + 360) % 360;
}
