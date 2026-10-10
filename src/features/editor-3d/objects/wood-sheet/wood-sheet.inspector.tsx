import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, NumberInput, Text } from "~/components/primitive";

import type { ObjectInspectorProps } from "../object-definition.types";
import { MELAMINE_FINISHES, MIN_SHEET_DIMENSION_MM } from "./wood-sheet.constants";
import type { WoodSheetObject } from "./wood-sheet.types";

function WoodSheetInspector({
	object,
	onPropsChange,
}: ObjectInspectorProps<WoodSheetObject>): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("wood-sheet");

	// --- COMPUTED STATES ---
	const { color, height, thickness, width } = object.props;

	// --- HANDLERS ---
	function handleWidthChange(value: number): void {
		onPropsChange({ width: value });
	}

	function handleHeightChange(value: number): void {
		onPropsChange({ height: value });
	}

	function handleThicknessChange(value: number): void {
		onPropsChange({ thickness: value });
	}

	function handleColorChange(value: string): void {
		onPropsChange({ color: value });
	}

	return (
		<Box className="flex flex-col gap-3">
			<Box className="grid grid-cols-3 gap-2">
				<NumberInput
					label={content.width.value}
					min={MIN_SHEET_DIMENSION_MM}
					unit="mm"
					value={width}
					onValueChange={handleWidthChange}
				/>
				<NumberInput
					label={content.height.value}
					min={MIN_SHEET_DIMENSION_MM}
					unit="mm"
					value={height}
					onValueChange={handleHeightChange}
				/>
				<NumberInput
					label={content.thickness.value}
					min={MIN_SHEET_DIMENSION_MM}
					unit="mm"
					value={thickness}
					onValueChange={handleThicknessChange}
				/>
			</Box>
			<Box className="flex flex-col gap-1">
				<Text className="text-xs text-neutral-500">{content.finish}</Text>
				<Box className="flex flex-wrap gap-1.5">
					{MELAMINE_FINISHES.map((finish) => (
						<FinishSwatch
							key={finish.color}
							color={finish.color}
							isSelected={finish.color === color}
							name={content.finishes[finish.id].value}
							onSelect={handleColorChange}
						/>
					))}
				</Box>
			</Box>
		</Box>
	);
}

export default WoodSheetInspector;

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
			variant="ghost"
			onClick={handleClick}
		/>
	);
}
