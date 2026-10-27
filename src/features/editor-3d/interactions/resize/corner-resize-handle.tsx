import { useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import type * as THREE from "three";

import type { Axis, AxisAlignedBox } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";
import { clearSnapGuides } from "../../store/interaction-store";
import { useDragInteraction } from "../use-drag-interaction";
import { createCornerResizeDragMove, type CornerSides } from "./corner-resize-drag";
import { HANDLE_COLOR, HANDLE_HOVER_COLOR } from "./resize.constants";
import { useConstantScreenSize } from "./use-constant-screen-size";

// NOTE: Edge of the cube before the constant screen size scaling (the face handles have a radius of 1)
const CUBE_SIZE = 1.5;

type CornerResizeHandleProps = {
	box: AxisAlignedBox;

	// A single object, or a set of objects resized as a single piece (e.g. a group)
	objectIds: string[];

	resizableAxes: Axis[];
	sides: CornerSides;
};

// Cube placed at one corner of an object, or of a set of objects (e.g. a group). Dragging it resizes
// one axis at a time, the one that best matches the pointer movement (see `createCornerResizeDragMove`).
function CornerResizeHandle({
	box,
	objectIds,
	resizableAxes,
	sides,
}: CornerResizeHandleProps): React.ReactElement {
	// --- HOOKS ---
	const { startDrag } = useDragInteraction();
	const getThreeState = useThree((state) => state.get);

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
		const { size } = getThreeState();

		startDrag(event, {
			onDragMove: createCornerResizeDragMove({
				box,
				camera: event.camera,
				objectIds,
				resizableAxes,
				sides,
				startPointer: { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY },
				viewport: { height: size.height, width: size.width },
			}),
			onDragEnd: clearSnapGuides,
		});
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
