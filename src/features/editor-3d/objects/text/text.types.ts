import type { SceneObjectBase } from "../../core/types";

export type TextProps = {
	// Dimensions in millimeters of the box the text is fitted into
	height: number;
	width: number;
};

// NOTE: The text it shows is the object name, so it's edited by renaming the object
export type TextObject = SceneObjectBase<"text", TextProps>;
