import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import {
	editorCommands,
	PresetThumbnailsRenderer,
	useIsPresetPlacementActive,
} from "~/features/editor-3d";

import PresetsModal from "./presets-modal";
import ToolbarButton from "./toolbar-button";

// Toolbar button that opens the "Plantillas" library. It looks pressed while a preset waits for the point
// where it's inserted, and clicking it then cancels the placement
function PresetsButton(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");
	const isPlacingPreset = useIsPresetPlacementActive();

	// --- STATES & REFS ---
	const [isModalOpen, setIsModalOpen] = useState(false);

	// --- HANDLERS ---
	function handleClick(): void {
		if (isPlacingPreset) editorCommands.cancelPlacement();
		else setIsModalOpen(true);
	}

	function handleModalClose(): void {
		setIsModalOpen(false);
	}

	return (
		<>
			<ToolbarButton
				icon="PRESETS"
				isPressed={isPlacingPreset}
				label={content.presets.title.value}
				onClick={handleClick}
			/>
			<PresetsModal
				isOpen={isModalOpen}
				onClose={handleModalClose}
			/>
			{isModalOpen && <PresetThumbnailsRenderer />}
		</>
	);
}

export default PresetsButton;
