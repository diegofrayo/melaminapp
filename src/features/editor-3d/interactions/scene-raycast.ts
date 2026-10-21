import * as THREE from "three";

import type { InsertionTarget } from "../core/placement";
import type { Axis, Vector3 } from "../core/types";
import { sceneUnitsToMm } from "../core/units";
import { SCENE_OBJECT_ID_KEY } from "../scene/scene-object-node.constants";

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// Point of the viewport (client coordinates), in pixels
export type ClientPoint = {
	x: number;
	y: number;
};

type CreatePointerRaycasterParams = {
	camera: THREE.Camera;
	canvasRect: DOMRect;
	clientPoint: ClientPoint;
};

// Raycaster from the camera through the given point of the canvas
export function createPointerRaycaster({
	camera,
	canvasRect,
	clientPoint,
}: CreatePointerRaycasterParams): THREE.Raycaster {
	const pointer = new THREE.Vector2(
		((clientPoint.x - canvasRect.left) / canvasRect.width) * 2 - 1,
		-((clientPoint.y - canvasRect.top) / canvasRect.height) * 2 + 1,
	);
	const raycaster = new THREE.Raycaster();
	raycaster.setFromCamera(pointer, camera);

	return raycaster;
}

type FindObjectFaceHitParams = {
	raycaster: THREE.Raycaster;
	scene: THREE.Scene;

	// Objects whose faces are ignored (the ray goes through them), e.g. the ones being moved
	excludeObjectIds?: string[];
};

export type ObjectFaceHit = {
	normal: InsertionTarget["normal"];
	objectId: string;
	// In millimeters
	point: Vector3;
};

// The face of the closest visible object hit by the ray (hidden objects are not rendered)
export function findObjectFaceHit({
	excludeObjectIds = [],
	raycaster,
	scene,
}: FindObjectFaceHitParams): ObjectFaceHit | null {
	for (const intersection of raycaster.intersectObjects(scene.children, true)) {
		const objectId = getFaceObjectId(intersection);

		if (objectId !== null && intersection.face && !excludeObjectIds.includes(objectId)) {
			const normal = intersection.face.normal
				.clone()
				.transformDirection(intersection.object.matrixWorld);

			return { normal: toAxisDirection(normal), objectId, point: toMillimeters(intersection.point) };
		}
	}

	return null;
}

// Point (in millimeters) where the ray hits the floor (Y = 0), `null` when it doesn't (e.g. the
// pointer is above the horizon)
export function findFloorHit(ray: THREE.Ray): Vector3 | null {
	const floorPoint = ray.intersectPlane(FLOOR_PLANE, new THREE.Vector3());

	return floorPoint === null ? null : { ...toMillimeters(floorPoint), y: 0 };
}

export function toMillimeters(point: THREE.Vector3): Vector3 {
	return {
		x: Math.round(sceneUnitsToMm(point.x)),
		y: Math.round(sceneUnitsToMm(point.y)),
		z: Math.round(sceneUnitsToMm(point.z)),
	};
}

// --- UTILS ---

// Id of the scene object the face belongs to.
// NOTE: Only the faces of the meshes of an object count, not its edges, nor the helpers of the scene
//       (grid, resize handles, selection box...)
function getFaceObjectId(intersection: THREE.Intersection): string | null {
	if (!(intersection.object instanceof THREE.Mesh) || !intersection.face) return null;

	let node: THREE.Object3D | null = intersection.object;

	while (node !== null) {
		const objectId: unknown = node.userData[SCENE_OBJECT_ID_KEY];

		if (typeof objectId === "string") return objectId;
		node = node.parent;
	}

	return null;
}

// Objects only rotate in 90° steps, so their faces always point along a world axis
function toAxisDirection(normal: THREE.Vector3): InsertionTarget["normal"] {
	const axis = (["y", "z"] as const).reduce<Axis>(
		(result, current) => (Math.abs(normal[current]) > Math.abs(normal[result]) ? current : result),
		"x",
	);

	return { axis, direction: normal[axis] < 0 ? -1 : 1 };
}
