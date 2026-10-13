import type { Vector3 } from "./types";

// NOTE: The document is stored in millimeters, but the 3D scene renders in meters (1 unit = 1 m).
//       Small scene values keep the camera, grid and lighting defaults working as expected.
const MILLIMETERS_PER_SCENE_UNIT = 1000;

export function mmToSceneUnits(millimeters: number): number {
	return millimeters / MILLIMETERS_PER_SCENE_UNIT;
}

export function sceneUnitsToMm(sceneUnits: number): number {
	return sceneUnits * MILLIMETERS_PER_SCENE_UNIT;
}

export function vectorToSceneUnits(vector: Vector3): [number, number, number] {
	return [mmToSceneUnits(vector.x), mmToSceneUnits(vector.y), mmToSceneUnits(vector.z)];
}

export function vectorToRadians(vector: Vector3): [number, number, number] {
	return [degreesToRadians(vector.x), degreesToRadians(vector.y), degreesToRadians(vector.z)];
}

// e.g. 600 -> "60 cm", 18 -> "1,8 cm"
export function formatCentimeters(millimeters: number): string {
	return `${(millimeters / 10).toLocaleString("es", { maximumFractionDigits: 2 })} cm`;
}

// --- UTILS ---

function degreesToRadians(degrees: number): number {
	return (degrees * Math.PI) / 180;
}
