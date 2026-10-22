import { clampOffsetAboveFloor } from "../core/box-anchors";
import type { Vector3 } from "../core/types";
import type { SceneObject } from "../objects/scene-object.types";
import type { CornerMove } from "../store/interaction-store";
import { getObjectsBox } from "./utils";

// Interaction state without a corner move, set when it ends or can't continue
export const CLEARED_CORNER_MOVE = { cornerMove: null, hoveredSourceCorner: null };

type ComputeCornerMoveOffsetParams = {
	cornerMove: CornerMove | null;
	objects: SceneObject[];
};

// Offset (in millimeters) that moves the source corner onto the target, raised when needed to keep
// the moving objects above the floor. `null` without a corner move in progress or a target.
// NOTE: Both the commit and the preview use it, so the preview always shows where the objects end up
export function computeCornerMoveOffset({
	cornerMove,
	objects,
}: ComputeCornerMoveOffsetParams): Vector3 | null {
	const target = cornerMove?.target ?? null;

	if (cornerMove === null || target === null) return null;

	const { objectIds, sourceCorner } = cornerMove;
	const movingObjects = objects.filter((object) => objectIds.includes(object.id));

	if (movingObjects.length === 0) return null;

	return clampOffsetAboveFloor({
		box: getObjectsBox(movingObjects),
		offset: {
			x: target.point.x - sourceCorner.x,
			y: target.point.y - sourceCorner.y,
			z: target.point.z - sourceCorner.z,
		},
	});
}

type HaveMovingObjectsChangedParams = {
	cornerMove: CornerMove;
	objects: SceneObject[];
};

// Whether any of the moving objects is no longer in `objects` as it was when the corner move started
export function haveMovingObjectsChanged({
	cornerMove,
	objects,
}: HaveMovingObjectsChangedParams): boolean {
	return cornerMove.movingObjects.some((movingObject) => !objects.includes(movingObject));
}
