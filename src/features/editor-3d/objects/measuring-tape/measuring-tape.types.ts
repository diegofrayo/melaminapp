import type { SceneObjectBase } from "../../core/types";

export type MeasuringTapeProps = {
	// Length in millimeters, along the local x axis
	length: number;
};

export type MeasuringTapeObject = SceneObjectBase<"measuring-tape", MeasuringTapeProps>;
