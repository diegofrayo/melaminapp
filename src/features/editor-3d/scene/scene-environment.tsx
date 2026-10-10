import { ContactShadows, GizmoHelper, GizmoViewcube, Grid, OrbitControls } from "@react-three/drei";

// Everything in the scene that is not a user object: lights, floor, camera controls and view cube
function SceneEnvironment(): React.ReactElement {
	return (
		<>
			<color
				args={["#f4f4f5"]}
				attach="background"
			/>
			<hemisphereLight args={["#ffffff", "#d4d4d8", 2]} />
			<directionalLight
				intensity={2}
				position={[3, 5, 2]}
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
			<ContactShadows
				blur={2}
				far={2}
				opacity={0.3}
				scale={10}
			/>

			<OrbitControls
				makeDefault
				maxPolarAngle={Math.PI / 2}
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
