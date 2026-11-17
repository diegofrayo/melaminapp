"use client";

import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import { editorCommands, useMeasurement, usePlacement } from "~/features/editor-3d";

import BoardsLayoutButton from "./components/boards-layout-button";
import CutlistButton from "./components/cutlist-button";
import DistanceInput from "./components/distance-input";
import ProjectNotesButton from "./components/project-notes-button";
import type { EditorToolbarVariant } from "./editor-toolbar.types";

type EditorBottomToolbarProps = {
	// Optional props
	// NOTE: Project name, used to name the downloaded cutlist CSV
	exportFileName?: string;
	// NOTE: "template" hides the notes, cutlist and boards buttons
	variant?: EditorToolbarVariant;
};

// Bottom bar of the editor page, always shown under the 3D view. At its start it has the "Notas" button
// (the project notes modal), the "Lista de cortes" button (the cutlist modal) and the "Tableros" button
// (the boards the pieces are cut from). At its end it shows the input to type a
// distance in millimeters while a measurement of the "Medir" tool is in progress, or the length while a
// measuring tape being placed has its start
function EditorBottomToolbar({
	exportFileName,
	variant = "project",
}: EditorBottomToolbarProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-bottom-toolbar");
	const measurement = useMeasurement();
	const placement = usePlacement();

	// --- COMPUTED STATES ---
	const isPlacingTapeEnd = placement !== null && placement.start !== null;

	// --- HANDLERS ---
	function handleMeasureDistanceChange(distance: number | null): void {
		editorCommands.setMeasurementTypedDistance(distance);
	}

	function handleMeasureEnterPress(): void {
		editorCommands.completeMeasurement();
	}

	function handleMeasureEscapePress(): void {
		editorCommands.cancelMeasurement();
	}

	function handleTapeLengthChange(length: number | null): void {
		editorCommands.setPlacementTypedLength(length);
	}

	function handleTapeEnterPress(): void {
		editorCommands.completePlacement();
	}

	function handleTapeEscapePress(): void {
		editorCommands.cancelPlacement();
	}

	return (
		<Box
			aria-label={content.label.value}
			className="flex h-10 min-w-0 items-center gap-2 border-t border-neutral-200 bg-white px-3"
			role="toolbar"
		>
			{variant === "project" && (
				<>
					<ProjectNotesButton />
					<CutlistButton {...(exportFileName === undefined ? {} : { exportFileName })} />
					<BoardsLayoutButton />
				</>
			)}
			<Box className="min-w-4 flex-1" />
			{/* NOTE: They mount with each new measurement or tape, so their text starts empty and they get the
			          focus */}
			{measurement !== null && (
				<DistanceInput
					label={content.measureDistance.value}
					onDistanceChange={handleMeasureDistanceChange}
					onEnterPress={handleMeasureEnterPress}
					onEscapePress={handleMeasureEscapePress}
				/>
			)}
			{isPlacingTapeEnd && (
				<DistanceInput
					label={content.tapeLength.value}
					onDistanceChange={handleTapeLengthChange}
					onEnterPress={handleTapeEnterPress}
					onEscapePress={handleTapeEscapePress}
				/>
			)}
		</Box>
	);
}

export default EditorBottomToolbar;
