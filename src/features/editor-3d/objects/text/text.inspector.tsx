import { useIntlayer } from "next-intlayer";

import { Box, NumberInput, Text } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_TEXT_DIMENSION_MM } from "./text.constants";
import type { TextObject } from "./text.types";

function TextInspector({ object, onPropsChange }: ObjectInspectorProps<TextObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("text");

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ height: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-2 gap-2">
				<NumberInput
					label={content.width.value}
					min={MIN_TEXT_DIMENSION_MM}
					unit="mm"
					value={object.props.width}
					onValueChange={handleWidthChange}
				/>
				<NumberInput
					label={content.height.value}
					min={MIN_TEXT_DIMENSION_MM}
					unit="mm"
					value={object.props.height}
					onValueChange={handleHeightChange}
				/>
			</Box>
			<Text className="text-xs text-neutral-500">{content.hint}</Text>
		</Box>
	);
}

export default TextInspector;
