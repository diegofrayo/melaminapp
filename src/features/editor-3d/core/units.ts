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

// Distance measured by the "Medir" tool, in millimeters and centimeters, e.g. 40 -> "40mm / 4cm",
// 405 -> "405mm / 40,5cm", 12.5 -> "12,5mm / 1,25cm"
export function formatMeasurementDistance(millimeters: number): string {
	const mm = millimeters.toLocaleString("es", { maximumFractionDigits: 1 });
	const cm = (millimeters / 10).toLocaleString("es", { maximumFractionDigits: 2 });

	return `${mm}mm / ${cm}cm`;
}

// --- UTILS ---

function degreesToRadians(degrees: number): number {
	return (degrees * Math.PI) / 180;
}
