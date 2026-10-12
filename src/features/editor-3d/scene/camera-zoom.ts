import type { OrbitControls } from "@react-three/drei";

type CameraControls = React.ComponentRef<typeof OrbitControls>;

// NOTE: Each step moves the camera this fraction closer to (or farther from) the orbit target
const ZOOM_STEP_SCALE = 0.8;

// NOTE: The zoom buttons live outside the canvas, so they reach the camera controls through
//       this reference instead of the React Three Fiber state
let cameraControls: CameraControls | null = null;

export function setCameraControls(controls: CameraControls | null): void {
	cameraControls = controls;
}

export function zoomCamera(direction: "in" | "out"): void {
	if (cameraControls === null) return;

	if (direction === "in") {
		cameraControls.dollyIn(ZOOM_STEP_SCALE);
	} else {
		cameraControls.dollyOut(ZOOM_STEP_SCALE);
	}
}
