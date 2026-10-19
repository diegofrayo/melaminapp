import { GizmoHelper, GizmoViewcube, Grid, OrbitControls } from "@react-three/drei";

import { setCameraControls } from "./camera-zoom";
import SceneAxes from "./scene-axes";
import {
	CAMERA_DAMPING_FACTOR,
	CAMERA_MAX_DISTANCE,
	CAMERA_MAX_POLAR_ANGLE,
	CAMERA_ROTATE_SPEED,
	SCENE_BACKGROUND_COLOR,
} from "./scene-environment.constants";

const SHADOW_AREA_SIZE = 6;

// Everything in the scene that is not a user object: lights, floor, axes, camera controls and view cube
function SceneEnvironment(): React.ReactElement {
	return (
		<>
			<color
				args={[SCENE_BACKGROUND_COLOR]}
				attach="background"
			/>
			<hemisphereLight args={["#ffffff", "#d4d4d8", 2]} />
			<directionalLight
				castShadow
				intensity={2}
				position={[3, 5, 2]}
				shadow-bias={-0.0005}
				shadow-camera-bottom={-SHADOW_AREA_SIZE}
				shadow-camera-left={-SHADOW_AREA_SIZE}
				shadow-camera-right={SHADOW_AREA_SIZE}
				shadow-camera-top={SHADOW_AREA_SIZE}
				shadow-mapSize={[2048, 2048]}
				shadow-normalBias={0.02}
			/>
			<directionalLight
				intensity={0.8}
				position={[-3, 2, -2]}
			/>

			{/* NOTE: Slightly below 0 to avoid flickering with the bottom face of objects */}
			<Grid
				cellColor="#d4d4d8"
				cellSize={0.1}
				fadeDistance={25}
				infiniteGrid
				position={[0, -0.001, 0]}
				sectionColor="#a1a1aa"
				sectionSize={1}
			/>
			{/* NOTE: Invisible floor that only displays the shadows of the objects */}
			<mesh
				position={[0, -0.0005, 0]}
				receiveShadow
				rotation={[-Math.PI / 2, 0, 0]}
			>
				<planeGeometry args={[SHADOW_AREA_SIZE * 4, SHADOW_AREA_SIZE * 4]} />
				<shadowMaterial opacity={0.18} />
			</mesh>
			<SceneAxes />

			<OrbitControls
				ref={setCameraControls}
				dampingFactor={CAMERA_DAMPING_FACTOR}
				enableDamping
				makeDefault
				maxDistance={CAMERA_MAX_DISTANCE}
				maxPolarAngle={CAMERA_MAX_POLAR_ANGLE}
				rotateSpeed={CAMERA_ROTATE_SPEED}
				target={[0, 0.2, 0]}
			/>
			<GizmoHelper
				alignment="bottom-right"
				margin={[72, 72]}
			>
				<GizmoViewcube />
			</GizmoHelper>
		</>
	);
}

export default SceneEnvironment;
