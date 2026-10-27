import { useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands, editorQueries } from "../../api";
import { getUnionBox, translateBox } from "../../core/bounds";
import type { Axis, AxisAlignedBox, Vector3 } from "../../core/types";
import { mmToSceneUnits } from "../../core/units";
import { getObjectBox, isGuideObject } from "../../objects/registry";
import type { SceneObject } from "../../objects/scene-object.types";
import { clearSnapGuides, setSnapGuides } from "../../store/interaction-store";
import { createVerticalPlaneFacingCamera, intersectRayWithPlane } from "../ray-math";
import { computeSnappedPosition } from "../snapping/compute-snapped-position";
import { DRAG_THRESHOLD_PX, useDragInteraction } from "../use-drag-interaction";

const MILLIMETERS_PER_SCENE_UNIT = 1 / mmToSceneUnits(1);

type MoveMode = "horizontal" | "vertical";

type MoveAnchor = {
	// Point of the object under the pointer when the drag (or the current mode) started, in scene units
	grabPoint: THREE.Vector3;
	mode: MoveMode;
	plane: THREE.Plane;

	// Position of the grabbed object when the drag (or the current mode) started
	position: Vector3;
};

type ViewportSize = { height: number; width: number };

type UseMoveInteractionReturn = {
	handleClick: (event: ThreeEvent<MouseEvent>) => void;
	handlePointerDown: (event: ThreeEvent<PointerEvent>) => void;
};

// Selects an object and, while the moving mode is active, drags it to move it.
// - Moving mode active: pressing on a selected object and dragging moves it together with the rest of the
//   selection (e.g. its whole group), on the floor plane, or up and down while holding Shift. Movement
//   snaps to nearby objects, guide lines and a 10 mm grid, unless Alt is pressed. Pressing an object
//   outside the selection selects it and turns the moving mode off instead (a drag then orbits the camera).
// - Moving mode inactive: pressing does nothing, so a drag that starts on the object orbits the camera.
//   A click (a press without dragging) selects the object instead.
// In both modes, Ctrl/⌘ + click adds or removes the object from the selection.
// A click (without dragging) on a corner of the selection starts a corner move instead
// (see `interactions/corner-move/`).
export function useMoveInteraction(object: SceneObject): UseMoveInteractionReturn {
	// --- HOOKS ---
	const get = useThree((state) => state.get);
	const { startDrag } = useDragInteraction();

	// --- HANDLERS ---
	function handlePointerDown(event: ThreeEvent<PointerEvent>): void {
		const { nativeEvent } = event;

		if (nativeEvent.button !== 0 || !editorQueries.isMovingModeActive()) return;

		event.stopPropagation();

		// NOTE: During a corner move a click picks the target and a drag orbits the camera
		//       (`useCornerMoveController`), so objects neither get selected nor dragged
		if (editorQueries.isCornerMoveActive()) return;

		if (nativeEvent.metaKey || nativeEvent.ctrlKey) {
			editorCommands.selectObject(object.id, { mode: "toggle" });
			return;
		}

		// NOTE: Pressing an object outside the selection selects it (its whole group, if any) and turns the
		//       moving mode off, so a drag from this press orbits the camera instead of moving it (MLM-60)
		if (!editorQueries.getSelectedObjectIds().includes(object.id)) {
			editorCommands.selectObject(object.id);
			editorCommands.setMovingModeActive(false);
			return;
		}

		// NOTE: Guides can't be moved, so they stay where they are (e.g. after selecting everything)
		const movingObjects = editorQueries
			.getObjects({ objectIds: editorQueries.getSelectedObjectIds() })
			.filter((movingObject) => !isGuideObject(movingObject));
		const startPositions = Object.fromEntries(movingObjects.map(({ id, position }) => [id, position]));
		const startBox = getUnionBox(movingObjects.map(getObjectBox));
		const otherBoxes = editorQueries.getObjectBoxes({ excludeObjectIds: Object.keys(startPositions) });
		const planes = editorQueries.getGuideSnapPlanes();

		// NOTE: Lowest position of the grabbed object that keeps the whole selection above the floor
		const minPositionY = object.position.y - startBox.min.y;
		let anchor = createAnchor({
			grabPoint: event.point.clone(),
			mode: "horizontal",
			position: object.position,
		});
		let lastPosition = object.position;
		let viewportSize = getViewportSize();

		startDrag(event, {
			onDragMove({ nativeEvent: moveEvent, ray }) {
				const mode: MoveMode = moveEvent.shiftKey ? "vertical" : "horizontal";
				const currentViewportSize = getViewportSize();
				const hasViewportChanged =
					currentViewportSize.width !== viewportSize.width ||
					currentViewportSize.height !== viewportSize.height;

				// NOTE: Switching modes mid-drag starts over from the current position, so the object doesn't jump
				if (mode !== anchor.mode || hasViewportChanged) {
					anchor = createAnchor({
						grabPoint: anchor.grabPoint.clone().add(toSceneOffset(anchor.position, lastPosition)),
						mode,
						position: lastPosition,
					});
				}

				// NOTE: When the canvas is resized mid-drag (e.g. selecting the object on pointer down opens the
				//       properties column), the camera projection changes and the point under the pointer is no
				//       longer the grab point. Re-anchoring on the point under the pointer keeps the object still
				if (hasViewportChanged) {
					viewportSize = currentViewportSize;
					anchor = reanchorUnderPointer(anchor, ray);
				}

				const hit = intersectRayWithPlane(ray, anchor.plane);
				if (!hit) return;

				const delta = hit.sub(anchor.grabPoint).multiplyScalar(MILLIMETERS_PER_SCENE_UNIT);
				const axes: Axis[] = mode === "horizontal" ? ["x", "z"] : ["y"];
				const { guides, position } = computeSnappedPosition({
					axes,
					isSnappingEnabled: !moveEvent.altKey,
					otherBoxes,
					planes,
					rawPosition: {
						x: anchor.position.x + (mode === "horizontal" ? delta.x : 0),
						y: anchor.position.y + (mode === "vertical" ? delta.y : 0),
						z: anchor.position.z + (mode === "horizontal" ? delta.z : 0),
					},
					startBox: translateStartBox(startBox, object.position, anchor.position),
					startPosition: anchor.position,
				});

				position.y = Math.max(position.y, minPositionY);
				lastPosition = position;
				setSnapGuides(guides);
				editorCommands.setObjectPositions(
					offsetPositions(startPositions, {
						x: position.x - object.position.x,
						y: position.y - object.position.y,
						z: position.z - object.position.z,
					}),
				);
			},
			onDragEnd: clearSnapGuides,
		});
	}

	// NOTE: With the moving mode active, the selection already happened on pointer down. When that press
	//       turned the mode off, this click selects the same object again, which changes nothing
	function handleClick(event: ThreeEvent<MouseEvent>): void {
		const { nativeEvent } = event;

		if (editorQueries.isMovingModeActive() || nativeEvent.button !== 0) return;

		// NOTE: The press was a drag that orbited the camera, which mustn't change the selection
		if (event.delta > DRAG_THRESHOLD_PX) return;

		event.stopPropagation();

		// NOTE: With the "Medir" tool active a click measures (`useMeasureController`), and in the placement
		//       mode it inserts an object (`usePlacementController`), instead of selecting
		if (editorQueries.isMeasureToolActive() || editorQueries.isPlacementActive()) return;

		const isToggleClick = nativeEvent.metaKey || nativeEvent.ctrlKey;
		editorCommands.selectObject(object.id, { mode: isToggleClick ? "toggle" : "replace" });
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

	function reanchorUnderPointer(currentAnchor: MoveAnchor, ray: THREE.Ray): MoveAnchor {
		const hit = intersectRayWithPlane(ray, currentAnchor.plane);
		if (!hit) return currentAnchor;

		return createAnchor({ grabPoint: hit, mode: currentAnchor.mode, position: currentAnchor.position });
	}

	function getViewportSize(): ViewportSize {
		const { height, width } = get().size;

		return { height, width };
	}

	return { handleClick, handlePointerDown };
}

// --- UTILS ---

function offsetPositions(positions: Record<string, Vector3>, offset: Vector3): Record<string, Vector3> {
	return Object.fromEntries(
		Object.entries(positions).map(([id, position]) => [
			id,
			{ x: position.x + offset.x, y: position.y + offset.y, z: position.z + offset.z },
		]),
	);
}

// Box of the selection at the anchor position (it changes when switching modes mid-drag)
function translateStartBox(
	startBox: AxisAlignedBox,
	startPosition: Vector3,
	anchorPosition: Vector3,
): AxisAlignedBox {
	return translateBox(startBox, {
		x: anchorPosition.x - startPosition.x,
		y: anchorPosition.y - startPosition.y,
		z: anchorPosition.z - startPosition.z,
	});
}

function toSceneOffset(from: Vector3, to: Vector3): THREE.Vector3 {
	return new THREE.Vector3(
		mmToSceneUnits(to.x - from.x),
		mmToSceneUnits(to.y - from.y),
		mmToSceneUnits(to.z - from.z),
	);
}
