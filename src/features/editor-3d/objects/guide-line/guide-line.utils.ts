import type { Vector3 } from "../../core/types";
import { GUIDE_LINE_ELEVATION_MM, GUIDE_LINE_HALF_LENGTH_MM } from "./guide-line.constants";
import type { GuideLineAxis } from "./guide-line.types";

type GuideLinePlacement = {
	axis: GuideLineAxis;
	// In millimeters
	position: Vector3;
};

// Position a guide line is stored with: vertical guides start on the floor (y = 0), and horizontal
// ones are never below it
export function getGuideLinePosition({ axis, position }: GuideLinePlacement): Vector3 {
	return { ...position, y: axis === "y" ? 0 : Math.max(0, position.y) };
}

// Ends of the drawn line, in millimeters, relative to the guide's position: horizontal guides are
// infinite along X (lifted `GUIDE_LINE_ELEVATION_MM` only when they're on the floor), and vertical ones
// go from the floor up, never below it.
// NOTE: Used by the guide line and by the preview of the "Medir" tool, so both match
export function getGuideLineSegment({ axis, position }: GuideLinePlacement): [Vector3, Vector3] {
	if (axis === "y") {
		return [
			{ x: 0, y: 0, z: 0 },
			{ x: 0, y: GUIDE_LINE_HALF_LENGTH_MM, z: 0 },
		];
	}

	const elevation = position.y === 0 ? GUIDE_LINE_ELEVATION_MM : 0;

	return [
		{ x: -GUIDE_LINE_HALF_LENGTH_MM, y: elevation, z: 0 },
		{ x: GUIDE_LINE_HALF_LENGTH_MM, y: elevation, z: 0 },
	];
}
