import * as THREE from "three";

// NOTE: Reused across calls to avoid allocations on every pointer move
const intersection = new THREE.Vector3();

export function intersectRayWithPlane(ray: THREE.Ray, plane: THREE.Plane): THREE.Vector3 | null {
	const point = ray.intersectPlane(plane, intersection);

	return point ? point.clone() : null;
}

type GetDistanceAlongAxisParams = {
	// A point on the axis and its (normalized) direction
	axisDirection: THREE.Vector3;
	axisOrigin: THREE.Vector3;
	ray: THREE.Ray;
};

// Returns how far (in scene units) along the axis is the point closest to the ray.
// Used to drag a handle along a single axis, no matter where the pointer is on the screen.
export function getDistanceAlongAxis({
	axisDirection,
	axisOrigin,
	ray,
}: GetDistanceAlongAxisParams): number {
	const originsOffset = new THREE.Vector3().subVectors(axisOrigin, ray.origin);
	const directionsDot = axisDirection.dot(ray.direction);
	const denominator = 1 - directionsDot * directionsDot;

	// NOTE: The ray is parallel to the axis, so there is no single closest point
	if (Math.abs(denominator) < 1e-6) return 0;

	return (
		(directionsDot * originsOffset.dot(ray.direction) - originsOffset.dot(axisDirection)) / denominator
	);
}

// Plane that contains the vertical axis and faces the camera, used to drag objects up and down
export function createVerticalPlaneFacingCamera(
	camera: THREE.Camera,
	point: THREE.Vector3,
): THREE.Plane {
	const normal = camera.getWorldDirection(new THREE.Vector3()).setY(0);

	if (normal.lengthSq() < 1e-6) normal.set(0, 0, 1);

	return new THREE.Plane().setFromNormalAndCoplanarPoint(normal.normalize(), point);
}

type GetClosestPointOnSegmentToRayParams = {
	end: THREE.Vector3;
	ray: THREE.Ray;
	start: THREE.Vector3;
};

// Returns the point of the segment closest to the ray, clamped to the segment ends (when the ray is
// parallel to the segment, the closest end). Used to snap the pointer to the edges of the objects.
export function getClosestPointOnSegmentToRay({
	end,
	ray,
	start,
}: GetClosestPointOnSegmentToRayParams): THREE.Vector3 {
	const pointOnSegment = new THREE.Vector3();

	ray.distanceSqToSegment(start, end, undefined, pointOnSegment);

	return pointOnSegment;
}
