import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, NumberInput, Paragraph, Select } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import type { ObjectInspectorProps } from "../object-definition.types";
import { LABELS_INTERVALS, MIN_TAPE_LENGTH_MM } from "./measuring-tape.constants";
import type { MeasuringTapeObject } from "./measuring-tape.types";

function MeasuringTapeInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<MeasuringTapeObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("measuring-tape");
	const labelsIntervalId = useId();

	// --- COMPUTED STATES ---
	const { labelsInterval, length } = object.props;

	// --- STYLES ---
	const classes = {
		selectContainer: "flex flex-col gap-1",
		selectLabel: "mb-0 text-xs font-normal text-neutral-500",
		selectTrigger:
			"h-8 rounded-md border border-neutral-300 bg-white px-2 tabular-nums focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
		selectItem: "text-sm tabular-nums",
	};

	// --- HANDLERS ---
	function handleLengthChange(value: number): void {
		onPropsChange({ length: value });
	}

	function handleLabelsIntervalChange(value: string): void {
		onPropsChange({ labelsInterval: Number(value) });
	}

	return (
		<Box className="flex flex-col gap-3">
			<NumberInput
				label={content.length.value}
				min={MIN_TAPE_LENGTH_MM}
				formatHint={formatCentimeters}
				unit="mm"
				value={length}
				onValueChange={handleLengthChange}
			/>
			<Select
				className={classes.selectTrigger}
				componentProps={{ label: content.labelsInterval.value }}
				containerProps={{ className: classes.selectContainer }}
				formattedValue={formatPercentage(labelsInterval)}
				id={labelsIntervalId}
				labelProps={{ className: classes.selectLabel }}
				value={String(labelsInterval)}
				onValueChange={handleLabelsIntervalChange}
			>
				{LABELS_INTERVALS.map((interval) => (
					<Select.Item
						key={interval}
						className={classes.selectItem}
						value={String(interval)}
					>
						{formatPercentage(interval)}
					</Select.Item>
				))}
			</Select>
			<Paragraph className="text-xs text-neutral-500">{content.hint}</Paragraph>
		</Box>
	);
}

export default MeasuringTapeInspector;

// --- UTILS ---

function formatPercentage(value: number): string {
	return `${value}%`;
}
