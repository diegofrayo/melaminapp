import { useId, useState } from "react";
import { useIntlayer } from "next-intlayer";

import { Box, InlineText, NumberInput, Select } from "~/components/primitive";
import {
	editorCommands,
	MIN_BOARD_SIZE_MM,
	useSceneBoardSettings,
	type BoardSettings,
} from "~/features/editor-3d";

// Common sizes of the melamine boards, in millimeters (length × width)
const BOARD_SIZE_PRESETS = [
	{ length: 2440, width: 2150 },
	{ length: 2800, width: 2070 },
	{ length: 2440, width: 1830 },
	{ length: 2150, width: 1830 },
] as const;

const CUSTOM_SIZE_VALUE = "custom";

// Controls of the "Tableros" modal: the board size (a preset or "Personalizado", with Largo and Ancho
// inputs) and the saw kerf. They change the project's board settings, saved with the scene.
function BoardsSettings(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");
	const settings = useSceneBoardSettings();
	const sizeSelectId = useId();

	// --- STATES & REFS ---
	// NOTE: Shows the custom inputs when the saved size isn't a preset, and keeps them while the user types
	//       a size that happens to be one
	const [isCustomSize, setIsCustomSize] = useState(() => getPresetValue(settings) === null);

	// --- COMPUTED STATES ---
	const presetValue = getPresetValue(settings);
	const sizeValue = isCustomSize || presetValue === null ? CUSTOM_SIZE_VALUE : presetValue;
	const unit = content.settings.unit.value;
	const sizeOptions = [
		...BOARD_SIZE_PRESETS.map((preset) => ({
			label: `${preset.length} × ${preset.width} ${unit}`,
			value: getSizeValue(preset),
		})),
		{ label: content.settings.custom.value, value: CUSTOM_SIZE_VALUE },
	];
	const selectedSizeLabel = sizeOptions.find((option) => option.value === sizeValue)?.label ?? "";

	// --- STYLES ---
	const classes = {
		selectContainer: "flex w-52 flex-col",
		selectLabel: "text-xs text-neutral-500",
		selectTrigger:
			"h-8 rounded-md border border-neutral-300 bg-white px-2 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none",
		selectItem: "text-sm",
		numberInput: "w-28",
	};

	// --- HANDLERS ---
	function handleSizeChange(value: string): void {
		const preset = BOARD_SIZE_PRESETS.find((item) => getSizeValue(item) === value);

		if (preset === undefined) {
			setIsCustomSize(true);
			return;
		}

		setIsCustomSize(false);
		editorCommands.setBoardSettings({ length: preset.length, width: preset.width });
	}

	function handleLengthChange(length: number): void {
		editorCommands.setBoardSettings({ length: Math.max(MIN_BOARD_SIZE_MM, length) });
	}

	function handleWidthChange(width: number): void {
		editorCommands.setBoardSettings({ width: Math.max(MIN_BOARD_SIZE_MM, width) });
	}

	function handleKerfChange(kerf: number): void {
		editorCommands.setBoardSettings({ kerf: Math.max(0, kerf) });
	}

	return (
		<Box className="flex items-start gap-3">
			{/* NOTE: Same structure as the `NumberInput` labels (a span wrapping the label, then the control
			          with `mt-1`), so the select lines up with the inputs next to it */}
			<Box className={classes.selectContainer}>
				<InlineText>
					<label
						className={classes.selectLabel}
						htmlFor={sizeSelectId}
					>
						{content.settings.size}
					</label>
				</InlineText>
				<Box className="mt-1">
					<Select
						className={classes.selectTrigger}
						formattedValue={selectedSizeLabel}
						id={sizeSelectId}
						value={sizeValue}
						onValueChange={handleSizeChange}
					>
						{sizeOptions.map((option) => (
							<Select.Item
								key={option.value}
								className={classes.selectItem}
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
					<Box className={classes.numberInput}>
						<NumberInput
							label={content.settings.length.value}
							min={MIN_BOARD_SIZE_MM}
							unit={unit}
							value={settings.length}
							onValueChange={handleLengthChange}
						/>
					</Box>
					<Box className={classes.numberInput}>
						<NumberInput
							label={content.settings.width.value}
							min={MIN_BOARD_SIZE_MM}
							unit={unit}
							value={settings.width}
							onValueChange={handleWidthChange}
						/>
					</Box>
				</>
			)}
			<Box className={classes.numberInput}>
				<NumberInput
					label={content.settings.kerf.value}
					min={0}
					unit={unit}
					value={settings.kerf}
					onValueChange={handleKerfChange}
				/>
			</Box>
		</Box>
	);
}

export default BoardsSettings;

// --- UTILS ---

type BoardSize = Pick<BoardSettings, "length" | "width">;

function getSizeValue({ length, width }: BoardSize): string {
	return `${length}x${width}`;
}

// The value of the preset with the settings' size, or `null` when it's not a preset
function getPresetValue(settings: BoardSettings): string | null {
	const preset = BOARD_SIZE_PRESETS.find(
		({ length, width }) => length === settings.length && width === settings.width,
	);

	return preset === undefined ? null : getSizeValue(preset);
}
