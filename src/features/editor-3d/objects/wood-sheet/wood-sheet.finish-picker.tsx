import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Paragraph } from "~/components/primitive";

import { MELAMINE_FINISHES } from "./wood-sheet.constants";

type WoodSheetFinishPickerProps = {
	// NOTE: `null` when no finish is selected (e.g. several sheets with different finishes)
	selectedColor: string | null;

	onColorChange: (color: string) => void;
};

function WoodSheetFinishPicker({
	selectedColor,
	onColorChange,
}: WoodSheetFinishPickerProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	return (
		<Box className="flex flex-col gap-1">
			<Paragraph className="text-xs text-neutral-500">{content.finish}</Paragraph>
			<Box className="flex flex-wrap gap-1.5">
				{MELAMINE_FINISHES.map((finish) => (
					<FinishSwatch
						key={finish.color}
						color={finish.color}
						isSelected={finish.color === selectedColor}
						name={content.finishes[finish.id].value}
						onSelect={onColorChange}
					/>
				))}
			</Box>
		</Box>
	);
}

export default WoodSheetFinishPicker;

// --- COMPONENTS ---

type FinishSwatchProps = {
	color: string;
	isSelected: boolean;
	name: string;
	onSelect: (color: string) => void;
};

function FinishSwatch({ color, isSelected, name, onSelect }: FinishSwatchProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		swatch: cn(
			"size-7 rounded-full border border-neutral-300 p-0 hover:bg-transparent",
			isSelected && "ring-2 ring-sky-500 ring-offset-2",
		),
	};

	// --- HANDLERS ---
	function handleClick(): void {
		onSelect(color);
	}

	return (
		<Button
			aria-label={name}
			aria-pressed={isSelected}
			className={classes.swatch}
			style={{ backgroundColor: color }}
			title={name}
			variant="GHOST"
			onClick={handleClick}
		/>
	);
}
