import { useEffect, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, InlineText, Modal, Paragraph, Title } from "~/components/primitive";
import dataClient from "~/features/data-client";
import { editorCommands, usePresets, usePresetThumbnail, type Preset } from "~/features/editor-3d";

type PresetsModalProps = {
	isOpen: boolean;

	// Event handlers
	onClose: () => void;
};

// The "Plantillas" library: pick a preset and "Seleccionar" closes the modal and starts its placement.
// The templates are loaded from the backend every time it opens, so the changes made on "/templates" show up.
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

type LoadStatus = "loading" | "loaded" | "error";

function PresetsPicker({ onClose }: PresetsPickerProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");
	const presets = usePresets();

	// --- STATES & REFS ---
	const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
	const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");

	// --- COMPUTED STATES ---
	// NOTE: The templates of a previous load are shown while they're loaded again
	const isLoading = loadStatus === "loading" && presets === null;
	const isEmpty = loadStatus === "loaded" && presets !== null && presets.length === 0;

	// --- HANDLERS ---
	function handleSelectClick(): void {
		if (selectedPresetId === null) return;

		editorCommands.startPresetPlacement(selectedPresetId);
		onClose();
	}

	// --- EFFECTS ---
	useEffect(function loadPresets() {
		let isUnmounted = false;

		dataClient.templates
			.findAllPublic()
			.then((templates) => {
				if (isUnmounted) return;

				editorCommands.setPresets(templates);
				setLoadStatus("loaded");
			})
			.catch(() => {
				if (!isUnmounted) setLoadStatus("error");
			});

		return (): void => {
			isUnmounted = true;
		};
	}, []);

	return (
		<>
			<Title
				as="h2"
				className="text-base"
			>
				{content.presets.title}
			</Title>
			{isLoading && (
				<Paragraph className={presetsPickerStyles.message}>{content.presets.loading}</Paragraph>
			)}
			{loadStatus === "error" && (
				<Paragraph className={presetsPickerStyles.error}>{content.presets.loadError}</Paragraph>
			)}
			{isEmpty && <Paragraph className={presetsPickerStyles.message}>{content.presets.empty}</Paragraph>}
			<Box className={presetsPickerStyles.grid}>
				{(presets ?? []).map((preset) => (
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
	error: cn("text-sm text-red-600"),
	footer: cn("flex justify-end gap-2"),
	message: cn("text-sm text-neutral-500"),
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
				<img
					alt={preset.name}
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
			"flex h-auto cursor-pointer flex-col items-stretch justify-start gap-0 overflow-hidden rounded-lg border-2 p-0 text-left",
			isSelected ? "border-sky-500" : "border-neutral-200 hover:border-neutral-400",
		),
		image: cn("aspect-4/3 w-full object-cover"),
		name: cn("truncate px-2 py-1.5 text-sm", isSelected && "bg-sky-50 text-sky-900"),
		placeholder: cn("aspect-4/3 w-full animate-pulse bg-neutral-100"),
	}) as const;
