import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";
import type { ListDropPosition } from "~/features/editor-3d";

type DropIndicatorProps = {
	position: ListDropPosition;
};

// Line that shows where the dragged item is going to be placed
function DropIndicator({ position }: DropIndicatorProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		line: cn(
			"pointer-events-none absolute inset-x-0 z-10 h-0.5 rounded-full bg-sky-500",
			position === "before" ? "-top-px" : "-bottom-px",
		),
	};

	return <Box className={classes.line} />;
}

export default DropIndicator;
