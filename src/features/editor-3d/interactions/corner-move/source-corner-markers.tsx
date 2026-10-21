import { useMemo } from "react";

import {
	useCornerMove,
	useHoveredSourceCorner,
	useIsMovingModeActive,
	useSceneObjects,
	useSelectedObjectIds,
} from "../../api";
import { CORNER_MOVE_COLOR } from "./corner-move.constants";
import { getSourceCornerCandidates } from "./get-source-corner-candidates";
import MarkerPoints from "./marker-points";

const MARKER_BORDER_COLOR = "#ffffff";
const MARKER_COLOR = "#0ea5e9";
const MARKER_SIZE_PX = 7;
const HOVERED_MARKER_SIZE_PX = 11;
const BORDER_PX = 3;

// Moving mode: marks the corners that can be picked as the source of a corner move while hovering a
// selected object, or empty space near a corner of the box of the selection (see
// `findHoveredSourceCorner`), and emphasizes the one near the pointer
function SourceCornerMarkers(): React.ReactElement | null {
	// --- HOOKS ---
	const hoveredSourceCorner = useHoveredSourceCorner();
	const cornerMove = useCornerMove();
	const isMovingModeActive = useIsMovingModeActive();
	const objects = useSceneObjects();
	const selectedObjectIds = useSelectedObjectIds();

	// --- COMPUTED STATES ---
	const isHovering = hoveredSourceCorner !== null;
	const hoveredObjectId = hoveredSourceCorner?.objectId ?? null;
	const candidates = useMemo(() => {
		const selectedObjects = objects.filter((object) => selectedObjectIds.includes(object.id));
		const hoveredObject = selectedObjects.find((object) => object.id === hoveredObjectId) ?? null;

		return isHovering ? getSourceCornerCandidates({ hoveredObject, selectedObjects }) : [];
	}, [hoveredObjectId, isHovering, objects, selectedObjectIds]);
	const hoveredCorner = hoveredSourceCorner?.corner ?? null;
	const hoveredCorners = useMemo(() => (hoveredCorner === null ? [] : [hoveredCorner]), [hoveredCorner]);
	const isVisible = isMovingModeActive && cornerMove === null && candidates.length > 0;

	if (!isVisible) return null;

	return (
		<group>
			<MarkerPoints
				color={MARKER_BORDER_COLOR}
				points={candidates}
				size={MARKER_SIZE_PX + BORDER_PX}
			/>
			<MarkerPoints
				color={MARKER_COLOR}
				points={candidates}
				renderOrder={12}
				size={MARKER_SIZE_PX}
			/>
			<MarkerPoints
				color={MARKER_BORDER_COLOR}
				points={hoveredCorners}
				renderOrder={13}
				size={HOVERED_MARKER_SIZE_PX + BORDER_PX}
			/>
			<MarkerPoints
				color={CORNER_MOVE_COLOR}
				points={hoveredCorners}
				renderOrder={14}
				size={HOVERED_MARKER_SIZE_PX}
			/>
		</group>
	);
}

export default SourceCornerMarkers;
