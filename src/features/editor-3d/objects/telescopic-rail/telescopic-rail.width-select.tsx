import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Paragraph, Select } from "~/components/primitive";

import { formatCentimeters } from "../../core/units";
import { TELESCOPIC_RAIL_WIDTHS_MM } from "./telescopic-rail.constants";

type TelescopicRailWidthSelectProps = {
	// NOTE: `null` shows no value (several rails with different widths)
	value: number | null;

	onValueChange: (value: number) => void;
};

function TelescopicRailWidthSelect({
	value,
	onValueChange,
}: TelescopicRailWidthSelectProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");
	const selectId = useId();

	// --- COMPUTED STATES ---
	const formattedValue = value === null ? "" : formatWidth(value);
	// NOTE: An empty value matches no option, so the select shows no value
	const selectValue = value === null ? "" : String(value);

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		onValueChange(Number(newValue));
	}

	return (
		<Box className={telescopicRailWidthSelectStyles.root}>
			<Select
				className={telescopicRailWidthSelectStyles.trigger}
				componentProps={{ label: content.width.value }}
				containerProps={{ className: telescopicRailWidthSelectStyles.container }}
				formattedValue={formattedValue}
				id={selectId}
				labelProps={{ className: telescopicRailWidthSelectStyles.label }}
				value={selectValue}
				onValueChange={handleValueChange}
			>
				{TELESCOPIC_RAIL_WIDTHS_MM.map((width) => (
					<Select.Item
						key={width}
						className={telescopicRailWidthSelectStyles.item}
						value={String(width)}
					>
						{formatWidth(width)}
					</Select.Item>
				))}
			</Select>
			{value !== null && (
				<Paragraph className={telescopicRailWidthSelectStyles.hint}>
					{formatCentimeters(value)}
				</Paragraph>
			)}
		</Box>
	);
}

// --- STYLES ---

const telescopicRailWidthSelectStyles = {
	root: cn("flex min-w-0 flex-col"),
	container: cn("flex min-w-0 flex-col gap-1"),
	// NOTE: The label's box keeps the base font size and only its text is small, like `NumberInput`,
	//       so the select lines up with the numeric inputs next to it
	label: cn("mb-0 font-normal text-neutral-500 [&>span]:text-xs"),
	// NOTE: Tight right side, so "700 mm" fits next to the chevron in a third of the panel's width
	trigger: cn(
		"h-8 gap-0.5 rounded-md border border-neutral-300 bg-white pr-0.5 pl-2 tabular-nums",
		"focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
	),
	item: cn("text-sm tabular-nums"),
	hint: cn("mt-0.5 ml-auto pr-1 text-2xs text-neutral-400 tabular-nums"),
};

export default TelescopicRailWidthSelect;

// --- UTILS ---

function formatWidth(width: number): string {
	return `${width} mm`;
}
