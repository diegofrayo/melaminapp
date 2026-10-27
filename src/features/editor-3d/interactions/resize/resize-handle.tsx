import { useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

import { editorQueries } from "../../api";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { mmToSceneUnits, vectorToSceneUnits } from "../../core/units";
import { clearSnapGuides } from "../../store/interaction-store";
import { getDistanceAlongAxis } from "../ray-math";
import { useDragInteraction } from "../use-drag-interaction";
import { applyResizeDrag } from "./apply-resize-drag";
import { HANDLE_COLOR, HANDLE_HOVER_COLOR } from "./resize.constants";
import { useConstantScreenSize } from "./use-constant-screen-size";

type ResizeHandleProps = {
	axis: Axis;
	box: AxisAlignedBox;
	objectIds: string[];
	side: 1 | -1;
};

// Handle placed at the center of one face of an object, or of a set of objects (e.g. a group).
// Dragging it moves that face along its axis.
function ResizeHandle({ axis, box, objectIds, side }: ResizeHandleProps): React.ReactElement {
	// --- HOOKS ---
	const { startDrag } = useDragInteraction();

	// --- STATES & REFS ---
	const [isHovered, setIsHovered] = useState(false);
	const groupRef = useRef<THREE.Group>(null);

	// --- HOOKS ---
	useCursor(isHovered, axis === "y" ? "ns-resize" : "ew-resize");
	useConstantScreenSize({ groupRef, isHovered });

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

		const axisDirection = new THREE.Vector3().setComponent(AXIS_INDEX[axis], side);
		const axisOrigin = new THREE.Vector3(...facePosition);

		const otherBoxes = editorQueries.getObjectBoxes({ excludeObjectIds: objectIds });
		const planes = editorQueries.getGuideSnapPlanes();

		startDrag(event, {
			onDragMove({ nativeEvent, ray }) {
				applyResizeDrag({
					axis,
					box,
					distance: getDistanceAlongAxis({ axisDirection, axisOrigin, ray }) / mmToSceneUnits(1),
					nativeEvent,
					objectIds,
					otherBoxes,
					planes,
					side,
				});
			},
			onDragEnd: clearSnapGuides,
		});
	}

	// NOTE: R3F dispatches the click to every object under the pointer, so without this the object
	// behind the handle would run its click selection (with the moving mode off) and change the selection
	function handleClick(event: ThreeEvent<MouseEvent>): void {
		event.stopPropagation();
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
				onClick={handleClick}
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
