import * as THREE from "three";

import type { Vector3 } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";
import type { ClientPoint } from "../scene-raycast";
import { POINT_SNAP_RADIUS_PX } from "./point-snapping.constants";

// What is needed to measure distances on the screen
export type ScreenContext = {
	camera: THREE.Camera;
	canvasRect: DOMRect;
	clientPoint: ClientPoint;
};

type FindClosestOnScreenParams<Candidate> = {
	candidates: Candidate[];
	screen: ScreenContext;
	// In millimeters
	toPoint: (candidate: Candidate) => Vector3;
};

// The candidate closest to the pointer on screen within `POINT_SNAP_RADIUS_PX`. On a tie, the first
// one wins.
export function findClosestOnScreen<Candidate>({
	candidates,
	screen,
	toPoint,
}: FindClosestOnScreenParams<Candidate>): Candidate | null {
	let closest: Candidate | null = null;
	let closestDistance = POINT_SNAP_RADIUS_PX;

	for (const candidate of candidates) {
		const distance = getScreenDistance({ point: toPoint(candidate), screen });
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
export function getScreenDistance({ point, screen }: GetScreenDistanceParams): number | null {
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
