"use client";

import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import { useMeasurement } from "~/features/editor-3d";

import MeasureDistanceInput from "./components/measure-distance-input";

// Bottom bar of the editor page, always shown under the 3D view. While a measurement of the "Medir"
// tool is in progress it shows, at its end, the input to type the distance in millimeters
function EditorBottomToolbar(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-bottom-toolbar");
	const measurement = useMeasurement();

	return (
		<Box
			aria-label={content.label.value}
			className="flex h-10 min-w-0 items-center gap-2 border-t border-neutral-200 bg-white px-3"
			role="toolbar"
		>
			<Box className="min-w-4 flex-1" />
			{/* NOTE: It mounts with each new measurement, so its text starts empty and it gets the focus */}
			{measurement !== null && <MeasureDistanceInput />}
		</Box>
	);
}

export default EditorBottomToolbar;
