import type { SceneObjectBase } from "../../core/types";

export type GuideLineAxis = "x" | "z";

export type GuideLineProps = {
	// Floor axis the line runs along (it is infinite in both directions)
	axis: GuideLineAxis;
};

export type GuideLineObject = SceneObjectBase<"guide-line", GuideLineProps>;
