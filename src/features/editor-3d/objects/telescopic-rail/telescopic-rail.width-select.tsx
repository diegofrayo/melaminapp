import { useId } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Select } from "~/components/primitive";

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
	);
}

// --- STYLES ---

const telescopicRailWidthSelectStyles = {
	container: cn("flex flex-col gap-1"),
	label: cn("mb-0 text-xs font-normal text-neutral-500"),
	trigger: cn(
		"h-8 rounded-md border border-neutral-300 bg-white px-2 tabular-nums",
		"focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
	),
	item: cn("text-sm tabular-nums"),
};

export default TelescopicRailWidthSelect;

// --- UTILS ---

function formatWidth(width: number): string {
	return `${width} mm`;
}
