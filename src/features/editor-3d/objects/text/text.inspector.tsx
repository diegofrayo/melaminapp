import { useIntlayer } from "next-intlayer";

import { Box, ColorInput, NumberInput, Paragraph } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_FONT_SIZE_PX, MIN_TEXT_DIMENSION_MM, MM_PER_PX, TEXT_LINE_HEIGHT } from "./text.constants";
import type { TextObject } from "./text.types";

function TextInspector({ object, onPropsChange }: ObjectInspectorProps<TextObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("text");

	// --- COMPUTED STATES ---
	const { color, fontSize, height, width } = object.props;

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ height: value });
	}

	function handleFontSizeChange(value: number): void {
		// NOTE: Grows the box when needed, so it keeps covering at least one line of text
		const lineHeight = Math.ceil(value * MM_PER_PX * TEXT_LINE_HEIGHT);

		onPropsChange({ fontSize: value, height: Math.max(height, lineHeight) });
	}

	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-2 gap-2">
				<NumberInput
					label={content.width.value}
					min={MIN_TEXT_DIMENSION_MM}
					unit="mm"
					value={width}
					onValueChange={handleWidthChange}
				/>
				<NumberInput
					label={content.height.value}
					min={MIN_TEXT_DIMENSION_MM}
					unit="mm"
					value={height}
					onValueChange={handleHeightChange}
				/>
				<NumberInput
					label={content.fontSize.value}
					min={MIN_FONT_SIZE_PX}
					unit="px"
					value={fontSize}
					step={30}
					onValueChange={handleFontSizeChange}
				/>
				<ColorInput
					label={content.color.value}
					value={color}
					onValueChange={handleColorChange}
				/>
			</Box>
			<Paragraph className="text-xs text-neutral-500">{content.hint}</Paragraph>
		</Box>
	);
}

export default TextInspector;
