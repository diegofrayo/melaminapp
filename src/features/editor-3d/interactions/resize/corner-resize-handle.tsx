import { useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type * as THREE from "three";

import type { Axis, AxisAlignedBox } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";
import { useDragInteraction } from "../use-drag-interaction";
import { createCornerResizeDragMove, type CornerSides } from "./corner-resize-drag";
import { HANDLE_COLOR, HANDLE_HOVER_COLOR } from "./resize.constants";
import { useConstantScreenSize } from "./use-constant-screen-size";

// NOTE: Edge of the cube before the constant screen size scaling (the face handles have a radius of 1)
const CUBE_SIZE = 1.5;

type CornerResizeHandleProps = {
	box: AxisAlignedBox;
	objectId: string;
	resizableAxes: Axis[];
	sides: CornerSides;
};

// Cube placed at one corner of a single object. Dragging it resizes width and depth together, or only
// the height while holding Shift (see `createCornerResizeDragMove`).
function CornerResizeHandle({
	box,
	objectId,
	resizableAxes,
	sides,
}: CornerResizeHandleProps): React.ReactElement {
	// --- HOOKS ---
	const { startDrag } = useDragInteraction();

	// --- STATES & REFS ---
	const [isHovered, setIsHovered] = useState(false);
	const groupRef = useRef<THREE.Group>(null);

	// --- HOOKS ---
	useCursor(isHovered, "nwse-resize");
	useConstantScreenSize({ groupRef, isHovered });

	// --- COMPUTED STATES ---
	const cornerPosition = vectorToSceneUnits({
		x: sides.x === 1 ? box.max.x : box.min.x,
		y: sides.y === 1 ? box.max.y : box.min.y,
		z: sides.z === 1 ? box.max.z : box.min.z,
	});

	// --- HANDLERS ---
	function handlePointerDown(event: ThreeEvent<PointerEvent>): void {
		if (event.nativeEvent.button !== 0) return;

		event.stopPropagation();
		startDrag(event, { onDragMove: createCornerResizeDragMove({ objectId, resizableAxes, sides }) });
	}

	// NOTE: Same as the face handles: keeps the click from reaching the object behind the handle, which
	//       would change the selection with the moving mode off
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
			position={cornerPosition}
		>
			<mesh
				onClick={handleClick}
				onPointerDown={handlePointerDown}
				onPointerOut={handlePointerOut}
				onPointerOver={handlePointerOver}
			>
				<boxGeometry args={[CUBE_SIZE, CUBE_SIZE, CUBE_SIZE]} />
				<meshBasicMaterial color={isHovered ? HANDLE_HOVER_COLOR : HANDLE_COLOR} />
			</mesh>
		</group>
	);
}

export default CornerResizeHandle;
