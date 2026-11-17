import { useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useIntlayer } from "next-intlayer";
import type { Group } from "three";

import cn from "@diegofrayo-pkg/cn";

import { Button } from "~/components/primitive";

import type { ActionMotion, ActionMotionKind } from "../actions/scene-action-motion";
import type { Vector3 } from "../core/types";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { useViewerMarkersContainer } from "./viewer-markers-container";

// NOTE: Seconds to open or close completely
const ANIMATION_DURATION_S = 0.6;

type ViewerActionTransformProps = {
	children: React.ReactNode;
	kind: ActionMotionKind;
	motion: ActionMotion;
};

// Moves its children between the closed state (no motion) and the open one (`motion`), animated, each time
// its marker is clicked. The open state lives only here: it's never saved and starts closed on every load.
// NOTE: The marker moves with its children, so it stays on the door or the drawer when it's open
function ViewerActionTransform({
	children,
	kind,
	motion,
}: ViewerActionTransformProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("viewer-action-transform");

	// --- STATES & REFS ---
	const [isOpen, setIsOpen] = useState(false);
	const groupRef = useRef<Group>(null);
	// NOTE: From 0 (closed) to 1 (open)
	const progressRef = useRef(0);

	// --- COMPUTED STATES ---
	const pivot = vectorToSceneUnits(motion.pivot);
	const inversePivot = vectorToSceneUnits(scaleVector(motion.pivot, -1));
	const markerLabel = isOpen ? content[kind].close.value : content[kind].open.value;

	// --- HANDLERS ---
	function handleMarkerClick(): void {
		setIsOpen(!isOpen);
	}

	// --- EFFECTS ---
	useFrame(function animateAction(_, delta) {
		const group = groupRef.current;
		const target = isOpen ? 1 : 0;

		if (group === null) return;

		const step = delta / ANIMATION_DURATION_S;
		progressRef.current =
			target > progressRef.current
				? Math.min(target, progressRef.current + step)
				: Math.max(target, progressRef.current - step);
		applyMotion({ group, motion, progress: easeInOut(progressRef.current) });
	});

	return (
		<group
			ref={groupRef}
			position={pivot}
		>
			<group position={inversePivot}>
				{children}
				<ViewerActionMarker
					isOpen={isOpen}
					label={markerLabel}
					position={vectorToSceneUnits(motion.markerPosition)}
					onClick={handleMarkerClick}
				/>
			</group>
		</group>
	);
}

export default ViewerActionTransform;

// --- COMPONENTS ---

// => ViewerActionMarker <=

type ViewerActionMarkerProps = {
	isOpen: boolean;
	label: string;
	position: [number, number, number];

	onClick: () => void;
};

// The point that runs the action: a small circle with a fixed size on screen, always visible
// NOTE: `Html` renders it in its own React root inside the canvas container, where R3F and the camera
//       controls listen too, so its pointer events stop here: a click on it neither selects nor clears
//       the selection, and a press on it doesn't orbit the camera. That root lives in the container
//       `ViewerCanvas` provides (see `viewer-markers-container.ts`)
function ViewerActionMarker({
	isOpen,
	label,
	position,
	onClick,
}: ViewerActionMarkerProps): React.ReactElement {
	// --- HOOKS ---
	const container = useViewerMarkersContainer();

	// --- STYLES ---
	const styles = viewerActionMarkerStyles({ isOpen });

	// --- HANDLERS ---
	function handleClick(event: React.MouseEvent): void {
		event.stopPropagation();
		onClick();
	}

	function handlePointerEvent(event: React.PointerEvent): void {
		event.stopPropagation();
	}

	return (
		<Html
			center
			portal={container}
			position={position}
			zIndexRange={[10, 0]}
		>
			<Button
				aria-label={label}
				aria-pressed={isOpen}
				className={styles.marker}
				title={label}
				onClick={handleClick}
				onPointerDown={handlePointerEvent}
				onPointerUp={handlePointerEvent}
			>
				<span className={styles.dot} />
			</Button>
		</Html>
	);
}

// NOTE: The button is bigger than the dot so it's easy to tap with a finger
const viewerActionMarkerStyles = ({ isOpen }: { isOpen: boolean }) =>
	({
		marker: cn("size-7 rounded-full p-0"),
		dot: cn(
			"block size-3.5 rounded-full border-2 border-white shadow-md ring-1 ring-black/20 transition-colors",
			isOpen ? "bg-amber-500" : "bg-sky-500",
		),
	}) as const;

// --- UTILS ---

type ApplyMotionParams = {
	group: Group;
	motion: ActionMotion;
	// From 0 (closed) to 1 (open)
	progress: number;
};

// The outer group sits on the pivot, so its rotation turns the children around it (the inner group moves
// them back by the pivot)
function applyMotion({ group, motion, progress }: ApplyMotionParams): void {
	const { pivot, rotation, translation } = motion;
	const offset = scaleVector(translation, progress);

	group.position.set(
		...vectorToSceneUnits({ x: pivot.x + offset.x, y: pivot.y + offset.y, z: pivot.z + offset.z }),
	);
	group.rotation.set(...vectorToRadians(scaleVector(rotation, progress)));
}

function scaleVector(vector: Vector3, factor: number): Vector3 {
	return { x: vector.x * factor, y: vector.y * factor, z: vector.z * factor };
}

function easeInOut(progress: number): number {
	return progress * progress * (3 - 2 * progress);
}
