import * as THREE from "three";

import { editorQueries, type CornerMoveTarget } from "../../api";
import { getBoxCorners, getBoxEdgeMidpoints, getBoxEdges, type BoxEdge } from "../../core/box-anchors";
import type { Axis, AxisAlignedBox, Vector3 } from "../../core/types";
import { sceneUnitsToMm, vectorToSceneUnits } from "../../core/units";
import { getObjectBox } from "../../objects/registry";
import { getClosestPointOnSegmentToRay } from "../ray-math";
import {
	createPointerRaycaster,
	findFloorHit,
	findObjectFaceHit,
	type ClientPoint,
	type ObjectFaceHit,
} from "../scene-raycast";
import { CORNER_SNAP_RADIUS_PX } from "./corner-move.constants";

// What is needed to measure distances on the screen
type ScreenContext = {
	camera: THREE.Camera;
	canvasRect: DOMRect;
	clientPoint: ClientPoint;
};

type FindCornerMoveTargetParams = ScreenContext & {
	isSnappingEnabled: boolean;
	// The objects of the corner move, which are never targets
	movingObjectIds: string[];
	scene: THREE.Scene;
};

// Target of the corner move under the pointer, by priority:
// 1. With snapping enabled, the closest corner or edge midpoint of another visible object within
//    `CORNER_SNAP_RADIUS_PX` on screen (a corner wins a tie)
// 2. With snapping enabled, the closest point of an edge of another visible object within that radius
// 3. The point of the face of another object under the pointer
// 4. The point of the floor (Y = 0) under the pointer
// `null` only when the pointer ray misses the floor too (e.g. above the horizon).
// NOTE: Corners and edge midpoints are returned exactly as they are (they can have half millimeters),
//       so the source corner lands exactly on them. Points under the pointer are rounded to millimeters.
export function findCornerMoveTarget({
	camera,
	canvasRect,
	clientPoint,
	isSnappingEnabled,
	movingObjectIds,
	scene,
}: FindCornerMoveTargetParams): CornerMoveTarget | null {
	const screen = { camera, canvasRect, clientPoint };
	const raycaster = createPointerRaycaster(screen);

	if (isSnappingEnabled) {
		const boxes = editorQueries.getObjectBoxes({ excludeObjectIds: movingObjectIds });
		const snapTarget =
			findPointSnapTarget({ boxes, screen }) ??
			findEdgeSnapTarget({ boxes, ray: raycaster.ray, screen });

		if (snapTarget !== null) return snapTarget;
	}

	const faceHit = findObjectFaceHit({ excludeObjectIds: movingObjectIds, raycaster, scene });

	if (faceHit !== null) return { kind: "face", point: getExactFacePoint(faceHit) };

	const floorPoint = findFloorHit(raycaster.ray);

	return floorPoint === null ? null : { kind: "floor", point: floorPoint };
}

// --- UTILS ---

type FindPointSnapTargetParams = {
	boxes: AxisAlignedBox[];
	screen: ScreenContext;
};

function findPointSnapTarget({ boxes, screen }: FindPointSnapTargetParams): CornerMoveTarget | null {
	// NOTE: Corners go first, so they win a tie with an edge midpoint (see `findClosestOnScreen`)
	const candidates: CornerMoveTarget[] = [
		...boxes.flatMap(getBoxCorners).map((point) => ({ kind: "corner" as const, point })),
		...boxes.flatMap(getBoxEdgeMidpoints).map((point) => ({ kind: "edge-midpoint" as const, point })),
	];

	return findClosestOnScreen({ candidates, screen });
}

type FindEdgeSnapTargetParams = {
	boxes: AxisAlignedBox[];
	ray: THREE.Ray;
	screen: ScreenContext;
};

function findEdgeSnapTarget({ boxes, ray, screen }: FindEdgeSnapTargetParams): CornerMoveTarget | null {
	const candidates = boxes
		.flatMap(getBoxEdges)
		.map((edge): CornerMoveTarget => ({ kind: "edge", point: getClosestEdgePoint({ edge, ray }) }));

	return findClosestOnScreen({ candidates, screen });
}

type GetClosestEdgePointParams = {
	edge: BoxEdge;
	ray: THREE.Ray;
};

// Point of the edge closest to the pointer ray, in millimeters.
// NOTE: Edges are axis-aligned, so only the coordinate along the edge is rounded. The other two are
//       kept exactly, so the point stays on the edge.
function getClosestEdgePoint({ edge, ray }: GetClosestEdgePointParams): Vector3 {
	const closestPoint = getClosestPointOnSegmentToRay({
		end: new THREE.Vector3(...vectorToSceneUnits(edge.end)),
		ray,
		start: new THREE.Vector3(...vectorToSceneUnits(edge.start)),
	});

	const { end, start } = edge;

	function getCoordinate(axis: Axis): number {
		if (start[axis] === end[axis]) return start[axis];

		const value = Math.round(sceneUnitsToMm(closestPoint[axis]));

		return Math.min(Math.max(value, Math.min(start[axis], end[axis])), Math.max(start[axis], end[axis]));
	}

	return { x: getCoordinate("x"), y: getCoordinate("y"), z: getCoordinate("z") };
}

// Point of the face under the pointer, in millimeters.
// NOTE: Faces are axis-aligned, so the coordinate along the normal is taken from the box of the object
//       instead of rounding the hit point, to keep the point exactly on the face
function getExactFacePoint({ normal, objectId, point }: ObjectFaceHit): Vector3 {
	const object = editorQueries.getObjects({ objectIds: [objectId] })[0];

	if (object === undefined) return point;

	const box = getObjectBox(object);

	return { ...point, [normal.axis]: normal.direction > 0 ? box.max[normal.axis] : box.min[normal.axis] };
}

type FindClosestOnScreenParams = {
	candidates: CornerMoveTarget[];
	screen: ScreenContext;
};

// The candidate closest to the pointer on screen within the snap radius. On a tie, the first one wins.
function findClosestOnScreen({
	candidates,
	screen,
}: FindClosestOnScreenParams): CornerMoveTarget | null {
	let closest: CornerMoveTarget | null = null;
	let closestDistance = CORNER_SNAP_RADIUS_PX;

	for (const candidate of candidates) {
		const distance = getScreenDistance({ point: candidate.point, screen });
		const isCloser =
			distance !== null && (closest === null ? distance <= closestDistance : distance < closestDistance);

		if (isCloser) {
			closest = candidate;
			closestDistance = distance;
		}
	}

	return closest;
}

type GetScreenDistanceParams = {
	// In millimeters
	point: Vector3;
	screen: ScreenContext;
};

// Distance in pixels between the pointer and the point projected on the screen. `null` when the point is
// behind the camera.
function getScreenDistance({ point, screen }: GetScreenDistanceParams): number | null {
	const { camera, canvasRect, clientPoint } = screen;
	const scenePoint = new THREE.Vector3(...vectorToSceneUnits(point));
	const pointInCameraSpace = scenePoint.clone().applyMatrix4(camera.matrixWorldInverse);

	// NOTE: The camera looks down its negative z axis
	if (pointInCameraSpace.z >= 0) return null;

	const projectedPoint = scenePoint.project(camera);
	const screenX = canvasRect.left + ((projectedPoint.x + 1) / 2) * canvasRect.width;
	const screenY = canvasRect.top + ((1 - projectedPoint.y) / 2) * canvasRect.height;

	return Math.hypot(screenX - clientPoint.x, screenY - clientPoint.y);
}
