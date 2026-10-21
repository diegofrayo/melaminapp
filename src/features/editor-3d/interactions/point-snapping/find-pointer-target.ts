import * as THREE from "three";

import { editorQueries, type PointerTarget } from "../../api";
import { getBoxCorners, getBoxEdgeMidpoints, getBoxEdges, type BoxEdge } from "../../core/box-anchors";
import type { Axis, AxisAlignedBox, Vector3 } from "../../core/types";
import { mmToSceneUnits, sceneUnitsToMm, vectorToSceneUnits } from "../../core/units";
import { GUIDE_LINE_HALF_LENGTH_MM } from "../../objects/guide-line/guide-line.constants";
import { getObjectBox } from "../../objects/registry";
import { getClosestPointOnSegmentToRay, intersectRayWithPlane } from "../ray-math";
import {
	createPointerRaycaster,
	findFloorHit,
	findObjectFaceHit,
	toMillimeters,
	type ObjectFaceHit,
} from "../scene-raycast";
import { findClosestOnScreen, type ScreenContext } from "./screen-distance";

// What the pointer hits over empty space (no snap target and no face). Defaults to the floor
export type PointerEmptySpaceFallback =
	| { type: "floor" }
	// No point: `findPointerTarget` returns `null`
	| { type: "none" }
	// In scene units
	| { type: "plane"; plane: THREE.Plane };

// In scene units
const MAX_PLANE_HIT_DISTANCE = mmToSceneUnits(GUIDE_LINE_HALF_LENGTH_MM);

// Sine of the smallest angle (3°) between the plane and the camera's view direction or the pointer ray for
// the plane's points to count
const MIN_PLANE_VIEW_ANGLE_SINE = Math.sin(THREE.MathUtils.degToRad(3));

type FindPointerTargetParams = ScreenContext & {
	// Objects that are never targets (e.g. the objects of the corner move)
	excludeObjectIds: string[];
	isSnappingEnabled: boolean;
	scene: THREE.Scene;

	emptySpaceFallback?: PointerEmptySpaceFallback;
};

// Point under the pointer, snapped to the objects, by priority:
// 1. With snapping enabled, the closest corner or edge midpoint of a visible, not excluded object within
//    `POINT_SNAP_RADIUS_PX` on screen (a corner wins a tie)
// 2. With snapping enabled, the closest point of an edge of a visible, not excluded object within that radius
// 3. The point of the face of a not excluded object under the pointer
// 4. Over empty space, `emptySpaceFallback`: the point of the floor (Y = 0) under the pointer (default),
//    nothing, or the point of the given plane under the pointer (never below the floor)
// `null` when the fallback is "none" or when the pointer ray misses the floor or the plane (e.g. above
// the horizon, or a plane seen almost edge-on: the camera's view direction or the ray within 3° of it).
// NOTE: Corners and edge midpoints are returned exactly as they are (they can have half millimeters),
//       so a point snapped to them is exact (e.g. the source corner of a corner move lands exactly on
//       them). Points under the pointer are rounded to millimeters.
export function findPointerTarget({
	camera,
	canvasRect,
	clientPoint,
	emptySpaceFallback = { type: "floor" },
	excludeObjectIds,
	isSnappingEnabled,
	scene,
}: FindPointerTargetParams): PointerTarget | null {
	const screen = { camera, canvasRect, clientPoint };
	const raycaster = createPointerRaycaster(screen);

	if (isSnappingEnabled) {
		const snapTarget = findPointerSnapTarget({ ...screen, excludeObjectIds });

		if (snapTarget !== null) return snapTarget;
	}

	const faceHit = findObjectFaceHit({ excludeObjectIds, raycaster, scene });

	if (faceHit !== null) return { kind: "face", point: getExactFacePoint(faceHit) };

	return findEmptySpaceTarget({ camera, fallback: emptySpaceFallback, ray: raycaster.ray });
}

type FindPointerSnapTargetParams = ScreenContext & {
	// Objects that are never targets
	excludeObjectIds: string[];
};

// Snap target under the pointer: the closest corner or edge midpoint of a visible, not excluded object
// within `POINT_SNAP_RADIUS_PX` on screen (a corner wins a tie), else the closest point of one of their
// edges within that radius. Faces and empty space are never targets: `null` without a snap target
export function findPointerSnapTarget({
	excludeObjectIds,
	...screen
}: FindPointerSnapTargetParams): PointerTarget | null {
	const boxes = editorQueries.getObjectBoxes({ excludeObjectIds });
	const raycaster = createPointerRaycaster(screen);

	return (
		findPointSnapTarget({ boxes, screen }) ?? findEdgeSnapTarget({ boxes, ray: raycaster.ray, screen })
	);
}

type FindPointerPlanePointParams = ScreenContext & {
	// In scene units
	plane: THREE.Plane;
};

// Point of the given plane under the pointer, in millimeters (rounded, never below the floor), ignoring
// the objects. `null` like the "plane" fallback of `findPointerTarget` (the plane seen almost edge-on, or
// hit too far away)
export function findPointerPlanePoint({
	camera,
	canvasRect,
	clientPoint,
	plane,
}: FindPointerPlanePointParams): Vector3 | null {
	const raycaster = createPointerRaycaster({ camera, canvasRect, clientPoint });
	const target = findEmptySpaceTarget({
		camera,
		fallback: { type: "plane", plane },
		ray: raycaster.ray,
	});

	return target?.point ?? null;
}

// --- UTILS ---

type FindEmptySpaceTargetParams = {
	camera: THREE.Camera;
	fallback: PointerEmptySpaceFallback;
	ray: THREE.Ray;
};

function findEmptySpaceTarget({
	camera,
	fallback,
	ray,
}: FindEmptySpaceTargetParams): PointerTarget | null {
	if (fallback.type === "none") return null;

	if (fallback.type === "floor") {
		const floorPoint = findFloorHit(ray);

		return floorPoint === null ? null : { kind: "floor", point: floorPoint };
	}

	// NOTE: A plane seen almost edge-on gives no point. When the camera looks almost along the plane (e.g. the
	//       side view), the camera is (almost) in it, so the rays hit it right next to the camera; a ray
	//       almost parallel to it hits it very far away
	if (isPlaneSeenEdgeOn({ camera, plane: fallback.plane, ray })) return null;

	const planePoint = intersectRayWithPlane(ray, fallback.plane);

	if (planePoint === null || ray.origin.distanceTo(planePoint) > MAX_PLANE_HIT_DISTANCE) return null;

	const point = toMillimeters(planePoint);

	return { kind: "plane", point: { ...point, y: Math.max(0, point.y) } };
}

type IsPlaneSeenEdgeOnParams = {
	camera: THREE.Camera;
	plane: THREE.Plane;
	ray: THREE.Ray;
};

function isPlaneSeenEdgeOn({ camera, plane, ray }: IsPlaneSeenEdgeOnParams): boolean {
	const normal = plane.normal.clone().normalize();
	const viewDirection = camera.getWorldDirection(new THREE.Vector3());

	return [viewDirection, ray.direction].some(
		(direction) => Math.abs(direction.dot(normal)) < MIN_PLANE_VIEW_ANGLE_SINE,
	);
}

type FindPointSnapTargetParams = {
	boxes: AxisAlignedBox[];
	screen: ScreenContext;
};

function findPointSnapTarget({ boxes, screen }: FindPointSnapTargetParams): PointerTarget | null {
	// NOTE: Corners go first, so they win a tie with an edge midpoint (see `findClosestOnScreen`)
	const candidates: PointerTarget[] = [
		...boxes.flatMap(getBoxCorners).map((point) => ({ kind: "corner" as const, point })),
		...boxes.flatMap(getBoxEdgeMidpoints).map((point) => ({ kind: "edge-midpoint" as const, point })),
	];

	return findClosestOnScreen({ candidates, screen, toPoint: getTargetPoint });
}

type FindEdgeSnapTargetParams = {
	boxes: AxisAlignedBox[];
	ray: THREE.Ray;
	screen: ScreenContext;
};

function findEdgeSnapTarget({ boxes, ray, screen }: FindEdgeSnapTargetParams): PointerTarget | null {
	const candidates = boxes
		.flatMap(getBoxEdges)
		.map((edge): PointerTarget => ({ kind: "edge", point: getClosestEdgePoint({ edge, ray }) }));

	return findClosestOnScreen({ candidates, screen, toPoint: getTargetPoint });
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

function getTargetPoint(target: PointerTarget): Vector3 {
	return target.point;
}
