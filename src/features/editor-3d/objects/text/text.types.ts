import type { SceneObjectBase } from "../../core/types";

export type TextProps = {
	color: string;

	// Size in pixels of the letters
	fontSize: number;

	// Dimensions in millimeters of the box of the text. The text wraps at its width.
	height: number;
	width: number;
};

// NOTE: The text it shows is the object name, so it's edited by renaming the object
export type TextObject = SceneObjectBase<"text", TextProps>;
