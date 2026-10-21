import * as THREE from "three";

import { editorQueries, type PointerTarget } from "../../api";
import { getBoxCorners, getBoxEdgeMidpoints, getBoxEdges, type BoxEdge } from "../../core/box-anchors";
import type { Axis, AxisAlignedBox, Vector3 } from "../../core/types";
import { sceneUnitsToMm, vectorToSceneUnits } from "../../core/units";
import { getObjectBox } from "../../objects/registry";
import { getClosestPointOnSegmentToRay } from "../ray-math";
import {
	createPointerRaycaster,
	findFloorHit,
	findObjectFaceHit,
	type ObjectFaceHit,
} from "../scene-raycast";
import { findClosestOnScreen, type ScreenContext } from "./screen-distance";

type FindPointerTargetParams = ScreenContext & {
	// Objects that are never targets (e.g. the objects of the corner move)
	excludeObjectIds: string[];
	isSnappingEnabled: boolean;
	scene: THREE.Scene;
};

// Point under the pointer, snapped to the objects, by priority:
// 1. With snapping enabled, the closest corner or edge midpoint of a visible, not excluded object within
//    `POINT_SNAP_RADIUS_PX` on screen (a corner wins a tie)
// 2. With snapping enabled, the closest point of an edge of a visible, not excluded object within that radius
// 3. The point of the face of a not excluded object under the pointer
// 4. The point of the floor (Y = 0) under the pointer
// `null` only when the pointer ray misses the floor too (e.g. above the horizon).
// NOTE: Corners and edge midpoints are returned exactly as they are (they can have half millimeters),
//       so a point snapped to them is exact (e.g. the source corner of a corner move lands exactly on
//       them). Points under the pointer are rounded to millimeters.
export function findPointerTarget({
	camera,
	canvasRect,
	clientPoint,
	excludeObjectIds,
	isSnappingEnabled,
	scene,
}: FindPointerTargetParams): PointerTarget | null {
	const screen = { camera, canvasRect, clientPoint };
	const raycaster = createPointerRaycaster(screen);

	if (isSnappingEnabled) {
		const boxes = editorQueries.getObjectBoxes({ excludeObjectIds });
		const snapTarget =
			findPointSnapTarget({ boxes, screen }) ??
			findEdgeSnapTarget({ boxes, ray: raycaster.ray, screen });

		if (snapTarget !== null) return snapTarget;
	}

	const faceHit = findObjectFaceHit({ excludeObjectIds, raycaster, scene });

	if (faceHit !== null) return { kind: "face", point: getExactFacePoint(faceHit) };

	const floorPoint = findFloorHit(raycaster.ray);

	return floorPoint === null ? null : { kind: "floor", point: floorPoint };
}

// --- UTILS ---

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
