import { useId, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, InlineText, NumberInput, Select, Title } from "~/components/primitive";
import {
	editorCommands,
	getBoardStock,
	MIN_BOARD_SIZE_MM,
	useSceneBoardSettings,
	type BoardStock,
	type CutlistObjectType,
} from "~/features/editor-3d";

type BoardSize = Pick<BoardStock, "length" | "width">;

// Common sizes of the boards of each type, in millimeters (length × width); the first one is the default
const BOARD_SIZE_PRESETS: Record<CutlistObjectType, readonly BoardSize[]> = {
	"wood-sheet": [
		{ length: 2440, width: 2150 },
		{ length: 2800, width: 2070 },
		{ length: 2440, width: 1830 },
		{ length: 2150, width: 1830 },
	],
	"grooved-board": [{ length: 2440, width: 1850 }],
};

const CUSTOM_SIZE_VALUE = "custom";

type BoardsSettingsProps = {
	objectType: CutlistObjectType;
	// Name of the board type, shown above its controls
	title: string;
};

// Controls of the "Tableros" modal for the stock board of one type (melamine or grooved board): its size
// (a preset or "Personalizado", with Largo and Ancho inputs) and its saw kerf. They change the project's
// board settings, saved with the scene.
function BoardsSettings({ objectType, title }: BoardsSettingsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");
	const stock = getBoardStock(useSceneBoardSettings(), objectType);
	const sizeSelectId = useId();

	// --- STATES & REFS ---
	// NOTE: Shows the custom inputs when the saved size isn't a preset, and keeps them while the user types
	//       a size that happens to be one
	const [isCustomSize, setIsCustomSize] = useState(
		() => getPresetValue({ objectType, size: stock }) === null,
	);

	// --- COMPUTED STATES ---
	const presets = BOARD_SIZE_PRESETS[objectType];
	const presetValue = getPresetValue({ objectType, size: stock });
	const sizeValue = isCustomSize || presetValue === null ? CUSTOM_SIZE_VALUE : presetValue;
	const unit = content.settings.unit.value;
	const sizeOptions = [
		...presets.map((preset) => ({
			label: `${preset.length} × ${preset.width} ${unit}`,
			value: getSizeValue(preset),
		})),
		{ label: content.settings.custom.value, value: CUSTOM_SIZE_VALUE },
	];
	const selectedSizeLabel = sizeOptions.find((option) => option.value === sizeValue)?.label ?? "";

	// --- HANDLERS ---
	function handleSizeChange(value: string): void {
		const preset = presets.find((item) => getSizeValue(item) === value);

		if (preset === undefined) {
			setIsCustomSize(true);
			return;
		}

		setIsCustomSize(false);
		setStock({ length: preset.length, width: preset.width });
	}

	function handleLengthChange(length: number): void {
		setStock({ length: Math.max(MIN_BOARD_SIZE_MM, length) });
	}

	function handleWidthChange(width: number): void {
		setStock({ width: Math.max(MIN_BOARD_SIZE_MM, width) });
	}

	function handleKerfChange(kerf: number): void {
		setStock({ kerf: Math.max(0, kerf) });
	}

	// --- UTILS ---
	function setStock(settings: Partial<BoardStock>): void {
		editorCommands.setBoardSettings({ objectType, settings });
	}

	return (
		<Box
			as="section"
			className={boardsSettingsStyles.container}
		>
			<Title
				as="h3"
				className={boardsSettingsStyles.title}
			>
				{title}
			</Title>
			<Box className={boardsSettingsStyles.controls}>
				{/* NOTE: Same structure as the `NumberInput` labels (a span wrapping the label, then the
				          control with `mt-1`), so the select lines up with the inputs next to it */}
				<Box className={boardsSettingsStyles.selectContainer}>
					<InlineText>
						<label
							className={boardsSettingsStyles.selectLabel}
							htmlFor={sizeSelectId}
						>
							{content.settings.size}
						</label>
					</InlineText>
					<Box className="mt-1">
						<Select
							className={boardsSettingsStyles.selectTrigger}
							formattedValue={selectedSizeLabel}
							id={sizeSelectId}
							value={sizeValue}
							onValueChange={handleSizeChange}
						>
							{sizeOptions.map((option) => (
								<Select.Item
									key={option.value}
									className={boardsSettingsStyles.selectItem}
									value={option.value}
								>
									{option.label}
								</Select.Item>
							))}
						</Select>
					</Box>
				</Box>
				{sizeValue === CUSTOM_SIZE_VALUE && (
					<>
						<Box className={boardsSettingsStyles.numberInput}>
							<NumberInput
								label={content.settings.length.value}
								min={MIN_BOARD_SIZE_MM}
								unit={unit}
								value={stock.length}
								onValueChange={handleLengthChange}
							/>
						</Box>
						<Box className={boardsSettingsStyles.numberInput}>
							<NumberInput
								label={content.settings.width.value}
								min={MIN_BOARD_SIZE_MM}
								unit={unit}
								value={stock.width}
								onValueChange={handleWidthChange}
							/>
						</Box>
					</>
				)}
				<Box className={boardsSettingsStyles.numberInput}>
					<NumberInput
						label={content.settings.kerf.value}
						min={0}
						unit={unit}
						value={stock.kerf}
						onValueChange={handleKerfChange}
					/>
				</Box>
			</Box>
		</Box>
	);
}

// --- STYLES ---

const boardsSettingsStyles = {
	container: cn("flex flex-col gap-1.5"),
	title: cn("text-xs font-semibold text-neutral-700"),
	controls: cn("flex items-start gap-3"),
	selectContainer: cn("flex w-52 flex-col"),
	selectLabel: cn("text-xs text-neutral-500"),
	selectTrigger: cn(
		"h-8 rounded-md border border-neutral-300 bg-white px-2 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
	),
	selectItem: cn("text-sm"),
	numberInput: cn("w-28"),
};

export default BoardsSettings;

// --- UTILS ---

function getSizeValue({ length, width }: BoardSize): string {
	return `${length}x${width}`;
}

type GetPresetValueParams = {
	objectType: CutlistObjectType;
	size: BoardSize;
};

// The value of the type's preset with that size, or `null` when it's not a preset
function getPresetValue({ objectType, size }: GetPresetValueParams): string | null {
	const preset = BOARD_SIZE_PRESETS[objectType].find(
		({ length, width }) => length === size.length && width === size.width,
	);

	return preset === undefined ? null : getSizeValue(preset);
}
