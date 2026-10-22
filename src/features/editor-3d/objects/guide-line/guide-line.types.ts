import type { SceneObjectBase } from "../../core/types";

// Axis the line runs along. The object's `position` is a point of the line:
// - "x": horizontal, infinite along X, at `position.y` (its height) and `position.z`
// - "y": vertical, from the floor (`position.y` is always 0) up, at `position.x` and `position.z`
export type GuideLineAxis = "x" | "y";

export type GuideLineProps = {
	axis: GuideLineAxis;

	// A vertical guide created by a Z measurement of the "Medir" tool: it marks a depth, so objects snap
	// to its Z instead of its X (see `getGuideLineSnapPlane`). Always `false` for a horizontal guide
	isDepthGuide: boolean;
};

export type GuideLineObject = SceneObjectBase<"guide-line", GuideLineProps>;
