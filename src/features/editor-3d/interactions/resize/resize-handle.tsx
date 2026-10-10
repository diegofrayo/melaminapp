import { useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { editorCommands } from "../../api";
import { DRAG_SNAP_STEP_MM, snapToStep } from "../../core/snapping";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { mmToSceneUnits, vectorToSceneUnits } from "../../core/units";
import { getDistanceAlongAxis } from "../ray-math";
import { useDragInteraction } from "../use-drag-interaction";

const MIN_SIZE_MM = 1;
const HANDLE_COLOR = "#0ea5e9";
const HANDLE_HOVER_COLOR = "#0369a1";

// NOTE: The handle is scaled with its distance to the camera, so it always looks the same size on screen
const HANDLE_SCREEN_SIZE_FACTOR = 0.009;

type ResizeHandleProps = {
	axis: Axis;
	box: AxisAlignedBox;
	objectId: string;
	side: 1 | -1;
};

// Handle placed at the center of one face of the object. Dragging it moves that face along its axis.
function ResizeHandle({ axis, box, objectId, side }: ResizeHandleProps): React.ReactElement {
	// --- HOOKS ---
	const { startDrag } = useDragInteraction();

	// --- STATES & REFS ---
	const [isHovered, setIsHovered] = useState(false);
	const groupRef = useRef<THREE.Group>(null);

	// --- HOOKS ---
	useCursor(isHovered, axis === "y" ? "ns-resize" : "ew-resize");
	useFrame(function keepConstantScreenSize({ camera }) {
		const group = groupRef.current;
		if (!group) return;

		const distance = group.getWorldPosition(new THREE.Vector3()).distanceTo(camera.position);
		group.scale.setScalar(distance * HANDLE_SCREEN_SIZE_FACTOR * (isHovered ? 1.35 : 1));
	});

	// --- COMPUTED STATES ---
	const facePosition = vectorToSceneUnits({
		x: (box.min.x + box.max.x) / 2,
		y: (box.min.y + box.max.y) / 2,
		z: (box.min.z + box.max.z) / 2,
		[axis]: side === 1 ? box.max[axis] : box.min[axis],
	});

	// --- HANDLERS ---
	function handlePointerDown(event: ThreeEvent<PointerEvent>): void {
		if (event.nativeEvent.button !== 0) return;

		event.stopPropagation();

		const startSize = box.max[axis] - box.min[axis];
		const axisDirection = new THREE.Vector3().setComponent(AXIS_INDEX[axis], side);
		const axisOrigin = new THREE.Vector3(...facePosition);

		startDrag(event, {
			onDragMove({ nativeEvent, ray }) {
				const distance = getDistanceAlongAxis({ axisDirection, axisOrigin, ray }) / mmToSceneUnits(1);
				const snappedDistance = nativeEvent.altKey
					? Math.round(distance)
					: snapToStep(distance, DRAG_SNAP_STEP_MM);

				editorCommands.resizeObject(objectId, {
					axis,
					side,
					size: Math.max(MIN_SIZE_MM, startSize + snappedDistance),
				});
			},
		});
	}

	function handlePointerOver(event: ThreeEvent<PointerEvent>): void {
		event.stopPropagation();
		setIsHovered(true);
	}

	function handlePointerOut(): void {
		setIsHovered(false);
	}

	return (
		<group
			ref={groupRef}
			position={facePosition}
		>
			<mesh
				onPointerDown={handlePointerDown}
				onPointerOut={handlePointerOut}
				onPointerOver={handlePointerOver}
			>
				<sphereGeometry args={[1, 20, 20]} />
				<meshBasicMaterial color={isHovered ? HANDLE_HOVER_COLOR : HANDLE_COLOR} />
			</mesh>
		</group>
	);
}

export default ResizeHandle;

// --- CONSTANTS ---

const AXIS_INDEX: Record<Axis, number> = { x: 0, y: 1, z: 2 };
