import { useIntlayer } from "next-intlayer";

import { Box, Button, Icon } from "~/components/primitive";

import { zoomCamera } from "./camera-zoom";

// Buttons rendered over the canvas, above the view cube, to zoom the camera in and out
function ZoomButtons(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("zoom-buttons");

	// --- HANDLERS ---
	function handleZoomInClick(): void {
		zoomCamera("in");
	}

	function handleZoomOutClick(): void {
		zoomCamera("out");
	}

	return (
		<Box className="absolute right-14 bottom-36 flex flex-col overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm">
			<Button
				aria-label={content.zoomIn.value}
				className="rounded-none"
				size="SM"
				title={content.zoomIn.value}
				variant="GHOST"
				onClick={handleZoomInClick}
			>
				<Icon name="ZOOM_IN" />
			</Button>
			<span className="h-px bg-neutral-200" />
			<Button
				aria-label={content.zoomOut.value}
				className="rounded-none"
				size="SM"
				title={content.zoomOut.value}
				variant="GHOST"
				onClick={handleZoomOutClick}
			>
				<Icon name="ZOOM_OUT" />
			</Button>
		</Box>
	);
}

export default ZoomButtons;
