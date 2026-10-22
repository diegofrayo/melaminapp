import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// NOTE: The handle is scaled with its distance to the camera, so it always looks the same size on screen
const HANDLE_SCREEN_SIZE_FACTOR = 0.009;
const HOVER_SCALE = 1.35;

type UseConstantScreenSizeParams = {
	groupRef: React.RefObject<THREE.Group | null>;
	isHovered: boolean;
};

// Keeps a resize handle at the same size on screen, slightly bigger while hovered
export function useConstantScreenSize({ groupRef, isHovered }: UseConstantScreenSizeParams): void {
	useFrame(function keepConstantScreenSize({ camera }) {
		const group = groupRef.current;
		if (!group) return;

		const distance = group.getWorldPosition(new THREE.Vector3()).distanceTo(camera.position);
		group.scale.setScalar(distance * HANDLE_SCREEN_SIZE_FACTOR * (isHovered ? HOVER_SCALE : 1));
	});
}
