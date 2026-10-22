import type { GuideLineAxis } from "./guide-line.types";

export const GUIDE_LINE_AXES: GuideLineAxis[] = ["x", "y"];

export const DEFAULT_GUIDE_LINE_AXIS: GuideLineAxis = "y";

// NOTE: 100 m each way (horizontal guides) or up (vertical guides), beyond the far plane of the camera
//       (see `editor-canvas.tsx`), so the line reads as infinite
export const GUIDE_LINE_HALF_LENGTH_MM = 100_000;

// NOTE: Horizontal guides on the floor are drawn slightly above it, so the line doesn't flicker with the
//       grid (z-fighting)
export const GUIDE_LINE_ELEVATION_MM = 1;

export const GUIDE_LINE_COLOR = "#000000";

// Same color as a selected measuring tape
export const SELECTED_GUIDE_LINE_COLOR = "#0ea5e9";

// Same color as the snap guides (`interactions/snapping/snap-guides.tsx`), shown while the objects being
// dragged are snapped to the guide
export const SNAPPED_GUIDE_LINE_COLOR = "#f97316";

// In scene units (meters)
export const GUIDE_LINE_DASH_SIZE = 0.05;
export const GUIDE_LINE_GAP_SIZE = 0.03;

// Position axes the user can change for each guide orientation: vertical guides always start on the
// floor (their `y` is fixed) and horizontal ones are infinite along X (their `x` has no effect)
export const GUIDE_LINE_MOVABLE_AXES: Record<GuideLineAxis, ["x" | "y", "z"]> = {
	x: ["y", "z"],
	y: ["x", "z"],
};
