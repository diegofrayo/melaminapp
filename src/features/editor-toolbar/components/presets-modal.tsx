import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, InlineText, Modal, Title } from "~/components/primitive";
import { editorCommands, getPresets, usePresetThumbnail, type Preset } from "~/features/editor-3d";

type PresetsModalProps = {
	isOpen: boolean;

	// Event handlers
	onClose: () => void;
};

// The "Plantillas" library: pick a preset and "Seleccionar" closes the modal and starts its placement
// NOTE: The popup unmounts its content when closed, so every time it opens with nothing selected
function PresetsModal({ isOpen, onClose }: PresetsModalProps): React.ReactElement {
	return (
		<Modal
			className={presetsModalStyles.popup}
			visible={isOpen}
			onCloseHandler={onClose}
		>
			<PresetsPicker onClose={onClose} />
		</Modal>
	);
}

// --- STYLES ---

const presetsModalStyles = {
	popup: cn(
		"flex max-h-[85dvh] w-3xl max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-lg outline-none",
	),
};

export default PresetsModal;

// --- COMPONENTS ---

// => PresetsPicker <=

type PresetsPickerProps = {
	// Event handlers
	onClose: () => void;
};

function PresetsPicker({ onClose }: PresetsPickerProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");

	// --- STATES & REFS ---
	const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

	// --- HANDLERS ---
	function handleSelectClick(): void {
		if (selectedPresetId === null) return;

		editorCommands.startPresetPlacement(selectedPresetId);
		onClose();
	}

	return (
		<>
			<Title
				as="h2"
				className="text-base"
			>
				{content.presets.title}
			</Title>
			<Box className={presetsPickerStyles.grid}>
				{getPresets().map((preset) => (
					<PresetCard
						key={preset.id}
						isSelected={preset.id === selectedPresetId}
						preset={preset}
						onSelect={setSelectedPresetId}
					/>
				))}
			</Box>
			<Box className={presetsPickerStyles.footer}>
				<Button
					variant="GHOST"
					onClick={onClose}
				>
					{content.presets.cancel}
				</Button>
				<Button
					disabled={selectedPresetId === null}
					variant="PRIMARY"
					onClick={handleSelectClick}
				>
					{content.presets.select}
				</Button>
			</Box>
		</>
	);
}

const presetsPickerStyles = {
	footer: cn("flex justify-end gap-2"),
	grid: cn("grid min-h-0 flex-1 grid-cols-3 gap-3 overflow-y-auto p-0.5"),
};

// => PresetCard <=

type PresetCardProps = {
	isSelected: boolean;
	preset: Preset;

	// Event handlers
	onSelect: (presetId: string) => void;
};

function PresetCard({ isSelected, preset, onSelect }: PresetCardProps): React.ReactElement {
	// --- HOOKS ---
	const thumbnail = usePresetThumbnail(preset.id);

	// --- STYLES ---
	const styles = presetCardStyles({ isSelected });

	// --- HANDLERS ---
	function handleClick(): void {
		onSelect(preset.id);
	}

	return (
		<Button
			aria-pressed={isSelected}
			className={styles.card}
			onClick={handleClick}
		>
			{thumbnail === null && <Box className={styles.placeholder} />}
			{thumbnail !== null && (
				// eslint-disable-next-line @next/next/no-img-element -- A data URL generated in the browser
				<img
					alt=""
					className={styles.image}
					src={thumbnail}
				/>
			)}
			<InlineText className={styles.name}>{preset.name}</InlineText>
		</Button>
	);
}

const presetCardStyles = ({ isSelected }: { isSelected: boolean }) =>
	({
		card: cn(
			// NOTE: `h-auto`, `p-0`, `gap-0` and the alignments replace the defaults of the `Button` primitive,
			//       which would lock the card to the height of a regular button
			"flex h-auto cursor-pointer flex-col items-stretch justify-start gap-0 overflow-hidden rounded-lg border-2 p-0 text-left",
			isSelected ? "border-sky-500" : "border-neutral-200 hover:border-neutral-400",
		),
		image: cn("aspect-4/3 w-full object-cover"),
		name: cn("truncate px-2 py-1.5 text-sm", isSelected && "bg-sky-50 text-sky-900"),
		placeholder: cn("aspect-4/3 w-full animate-pulse bg-neutral-100"),
	}) as const;
