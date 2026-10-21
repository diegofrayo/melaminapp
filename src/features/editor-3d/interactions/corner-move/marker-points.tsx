import { useEffect, useMemo } from "react";
import * as THREE from "three";

import type { Vector3 } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";

type MarkerPointsProps = {
	color: string;
	// In millimeters
	points: Vector3[];
	// In pixels, the same at any zoom level
	size: number;

	renderOrder?: number;
};

// Square markers drawn on top of the scene. They are ignored by the raycasts (pointer events, snapping)
function MarkerPoints({ color, points, renderOrder = 11, size }: MarkerPointsProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const geometry = useMemo(() => createGeometry(points), [points]);

	// --- EFFECTS ---
	useEffect(
		function disposeGeometry() {
			return (): void => {
				geometry.dispose();
			};
		},
		[geometry],
	);

	return (
		<points
			geometry={geometry}
			raycast={ignoreRaycast}
			renderOrder={renderOrder}
		>
			<pointsMaterial
				color={color}
				depthTest={false}
				size={size}
				sizeAttenuation={false}
				transparent
			/>
		</points>
	);
}

export default MarkerPoints;

// --- UTILS ---

function createGeometry(points: Vector3[]): THREE.BufferGeometry {
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		"position",
		new THREE.Float32BufferAttribute(points.flatMap(vectorToSceneUnits), 3),
	);

	return geometry;
}

function ignoreRaycast(): void {
	// NOTE: Markers must never be hit, so they don't block clicks on the objects behind them
}
