import { useIntlayer } from "next-intlayer";

import { Box, NumberInput, Text } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import { MIN_TAPE_LENGTH_MM } from "./measuring-tape.constants";
import type { MeasuringTapeObject } from "./measuring-tape.types";

function MeasuringTapeInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<MeasuringTapeObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("measuring-tape");

	// --- HANDLERS ---
	function handleLengthChange(value: number): void {
		onPropsChange({ length: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<NumberInput
				label={content.length.value}
				min={MIN_TAPE_LENGTH_MM}
				unit="mm"
				value={object.props.length}
				onValueChange={handleLengthChange}
			/>
			<Text className="text-xs text-neutral-500">{content.hint}</Text>
		</Box>
	);
}

export default MeasuringTapeInspector;
