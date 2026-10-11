import type { SceneObjectBase } from "../../core/types";

export type MeasuringTapeProps = {
	// Length in millimeters, along the local x axis
	length: number;

	// Distance between the labels shown along the tape, as a percentage of its length (10, 20... 100)
	labelsInterval: number;
};

export type MeasuringTapeObject = SceneObjectBase<"measuring-tape", MeasuringTapeProps>;
