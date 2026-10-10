import { Box } from "~/components/primitive";

import { useInteractionStore } from "../../store/interaction-store";

// Rectangle drawn while selecting with the box selection. It's rendered over the canvas, as HTML.
function SelectionRectangle(): React.ReactElement | null {
	// --- HOOKS ---
	const rectangle = useInteractionStore((state) => state.selectionRectangle);

	if (rectangle === null) return null;

	return (
		<Box
			className="pointer-events-none absolute border border-dashed border-sky-500 bg-sky-500/10"
			style={{ left: rectangle.x, top: rectangle.y, width: rectangle.width, height: rectangle.height }}
		/>
	);
}

export default SelectionRectangle;
