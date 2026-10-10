import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands } from "../../api";
import { DRAG_SNAP_STEP_MM, snapToStep } from "../../core/snapping";
import type { Vector3 } from "../../core/types";
import { mmToSceneUnits } from "../../core/units";
import { getObjectBox } from "../../objects/registry";
import type { SceneObject } from "../../objects/scene-object.types";
import { createVerticalPlaneFacingCamera, intersectRayWithPlane } from "../ray-math";
import { useDragInteraction } from "../use-drag-interaction";

const MILLIMETERS_PER_SCENE_UNIT = 1 / mmToSceneUnits(1);

type MoveMode = "horizontal" | "vertical";

type MoveAnchor = {
	// Point of the object under the pointer when the drag (or the current mode) started, in scene units
	grabPoint: THREE.Vector3;
	mode: MoveMode;
	plane: THREE.Plane;
	position: Vector3;
};

type UseMoveInteractionReturn = {
	handlePointerDown: (event: ThreeEvent<PointerEvent>) => void;
};

// Drag an object to move it on the floor plane, or up and down while holding Shift.
// Movement snaps to a 10 mm grid unless Alt is pressed.
export function useMoveInteraction(object: SceneObject): UseMoveInteractionReturn {
	// --- HOOKS ---
	const get = useThree((state) => state.get);
	const { startDrag } = useDragInteraction();

	// --- HANDLERS ---
	function handlePointerDown(event: ThreeEvent<PointerEvent>): void {
		if (event.nativeEvent.button !== 0) return;

		event.stopPropagation();
		editorCommands.selectObject(object.id);

		// NOTE: Distance between the center and the bottom of the object, to keep it above the floor
		const centerToBottom = object.position.y - getObjectBox(object).min.y;
		let anchor = createAnchor({
			grabPoint: event.point.clone(),
			mode: "horizontal",
			position: object.position,
		});
		let lastPosition = object.position;

		startDrag(event, {
			onDragMove({ nativeEvent, ray }) {
				const mode: MoveMode = nativeEvent.shiftKey ? "vertical" : "horizontal";

				// NOTE: Switching modes mid-drag starts over from the current position, so the object doesn't jump
				if (mode !== anchor.mode) {
					anchor = createAnchor({
						grabPoint: anchor.grabPoint.clone().add(toSceneOffset(anchor.position, lastPosition)),
						mode,
						position: lastPosition,
					});
				}

				const hit = intersectRayWithPlane(ray, anchor.plane);
				if (!hit) return;

				const snap = (value: number): number =>
					nativeEvent.altKey ? Math.round(value) : snapToStep(value, DRAG_SNAP_STEP_MM);
				const delta = hit.sub(anchor.grabPoint).multiplyScalar(MILLIMETERS_PER_SCENE_UNIT);
				const position: Vector3 =
					mode === "horizontal"
						? {
								...anchor.position,
								x: anchor.position.x + snap(delta.x),
								z: anchor.position.z + snap(delta.z),
							}
						: { ...anchor.position, y: Math.max(anchor.position.y + snap(delta.y), centerToBottom) };

				lastPosition = position;
				editorCommands.setObjectPosition(object.id, position);
			},
		});
	}

	// --- UTILS ---
	type CreateAnchorParams = Omit<MoveAnchor, "plane">;

	function createAnchor({ grabPoint, mode, position }: CreateAnchorParams): MoveAnchor {
		const plane =
			mode === "horizontal"
				? new THREE.Plane(new THREE.Vector3(0, 1, 0), -grabPoint.y)
				: createVerticalPlaneFacingCamera(get().camera, grabPoint);

		return { grabPoint, mode, plane, position };
	}

	return { handlePointerDown };
}

// --- UTILS ---

function toSceneOffset(from: Vector3, to: Vector3): THREE.Vector3 {
	return new THREE.Vector3(
		mmToSceneUnits(to.x - from.x),
		mmToSceneUnits(to.y - from.y),
		mmToSceneUnits(to.z - from.z),
	);
}
