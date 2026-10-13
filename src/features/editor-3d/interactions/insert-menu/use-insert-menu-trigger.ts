import { useEffect } from "react";
import { useThree, type RootState } from "@react-three/fiber";
import * as THREE from "three";

import type { InsertionTarget } from "../../core/placement";
import type { Axis, Vector3 } from "../../core/types";
import { sceneUnitsToMm } from "../../core/units";
import { SCENE_OBJECT_ID_KEY } from "../../scene/scene-object-node.constants";
import { setInsertMenu } from "../../store/interaction-store";

// NOTE: The right button also pans the camera, so the menu only opens when the pointer barely moved
const CLICK_MAX_DISTANCE_PX = 4;
const RIGHT_BUTTON = 2;
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// A right click (without dragging) on the 3D view opens the insert menu, with the point of the floor or
// the face of the object under the pointer. It must be used inside the `Canvas`, to access the camera.
export function useInsertMenuTrigger(): void {
	// --- HOOKS ---
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function listenToRightClicks() {
			const { events, gl } = get();
			const container = events.connected instanceof HTMLElement ? events.connected : gl.domElement;
			let pressPoint: { x: number; y: number } | null = null;

			function handlePointerDown(event: PointerEvent): void {
				pressPoint = event.button === RIGHT_BUTTON ? { x: event.clientX, y: event.clientY } : null;
			}

			function handlePointerUp(event: PointerEvent): void {
				if (event.button !== RIGHT_BUTTON || pressPoint === null) return;

				const distance = Math.hypot(event.clientX - pressPoint.x, event.clientY - pressPoint.y);
				pressPoint = null;

				if (distance > CLICK_MAX_DISTANCE_PX) return;

				setInsertMenu({
					screenPoint: { x: event.clientX, y: event.clientY },
					target: findInsertionTarget({ event, state: get() }),
				});
			}

			// NOTE: The browser menu would cover the insert menu
			function handleContextMenu(event: MouseEvent): void {
				event.preventDefault();
			}

			container.addEventListener("pointerdown", handlePointerDown);
			container.addEventListener("pointerup", handlePointerUp);
			container.addEventListener("contextmenu", handleContextMenu);

			return (): void => {
				container.removeEventListener("pointerdown", handlePointerDown);
				container.removeEventListener("pointerup", handlePointerUp);
				container.removeEventListener("contextmenu", handleContextMenu);
			};
		},
		[get],
	);
}

// --- UTILS ---

type FindInsertionTargetParams = {
	event: PointerEvent;
	state: RootState;
};

// The face of the closest visible object under the pointer, or the floor
function findInsertionTarget({ event, state }: FindInsertionTargetParams): InsertionTarget | null {
	const { camera, gl, scene } = state;
	const canvasRect = gl.domElement.getBoundingClientRect();
	const pointer = new THREE.Vector2(
		((event.clientX - canvasRect.left) / canvasRect.width) * 2 - 1,
		-((event.clientY - canvasRect.top) / canvasRect.height) * 2 + 1,
	);
	const raycaster = new THREE.Raycaster();
	raycaster.setFromCamera(pointer, camera);

	const objectHit = raycaster.intersectObjects(scene.children, true).find(isObjectFace);

	if (objectHit?.face) {
		const normal = objectHit.face.normal.clone().transformDirection(objectHit.object.matrixWorld);

		return { normal: toAxisDirection(normal), point: toMillimeters(objectHit.point) };
	}

	const floorPoint = raycaster.ray.intersectPlane(FLOOR_PLANE, new THREE.Vector3());

	return floorPoint === null
		? null
		: { normal: { axis: "y", direction: 1 }, point: toMillimeters(floorPoint) };
}

// NOTE: Only the faces of the meshes of an object count, not its edges, nor the helpers of the scene
//       (grid, resize handles, selection box...)
function isObjectFace(intersection: THREE.Intersection): boolean {
	if (!(intersection.object instanceof THREE.Mesh) || !intersection.face) return false;

	let node: THREE.Object3D | null = intersection.object;

	while (node !== null) {
		if (node.userData[SCENE_OBJECT_ID_KEY] !== undefined) return true;
		node = node.parent;
	}

	return false;
}

// Objects only rotate in 90° steps, so their faces always point along a world axis
function toAxisDirection(normal: THREE.Vector3): InsertionTarget["normal"] {
	const axis = (["y", "z"] as const).reduce<Axis>(
		(result, current) => (Math.abs(normal[current]) > Math.abs(normal[result]) ? current : result),
		"x",
	);

	return { axis, direction: normal[axis] < 0 ? -1 : 1 };
}

function toMillimeters(point: THREE.Vector3): Vector3 {
	return {
		x: Math.round(sceneUnitsToMm(point.x)),
		y: Math.round(sceneUnitsToMm(point.y)),
		z: Math.round(sceneUnitsToMm(point.z)),
	};
}
