import { Line } from "@react-three/drei";

import { useCornerMove, useCornerMoveOffset, useSceneObjects } from "../../api";
import { getUnionBox, translateBox } from "../../core/bounds";
import { BOX_EDGE_INDEXES, getBoxVertices } from "../../core/box-anchors";
import { vectorToSceneUnits } from "../../core/units";
import { getObjectBox } from "../../objects/registry";
import { CORNER_MOVE_COLOR } from "./corner-move.constants";

// Corner move: once the source corner is picked, shows where the selection will end up (the outline of
// its box moved by the offset of the commit, floor clamp included) and a line from the source corner to
// the target. Nothing while there is no target.
function CornerMovePreview(): React.ReactElement | null {
	// --- HOOKS ---
	const cornerMove = useCornerMove();
	const offset = useCornerMoveOffset();
	const objects = useSceneObjects();

	if (cornerMove === null || cornerMove.target === null || offset === null) return null;

	// --- COMPUTED STATES ---
	const movingObjects = objects.filter((object) => cornerMove.objectIds.includes(object.id));
	const ghostVertices = getBoxVertices(
		translateBox(getUnionBox(movingObjects.map(getObjectBox)), offset),
	).map(vectorToSceneUnits);
	const ghostEdges = BOX_EDGE_INDEXES.flatMap(([from, to]) => [
		ghostVertices[from],
		ghostVertices[to],
	]).filter((vertex) => vertex !== undefined);
	const linePoints = [
		vectorToSceneUnits(cornerMove.sourceCorner),
		vectorToSceneUnits(cornerMove.target.point),
	];

	return (
		<group>
			<Line
				color={CORNER_MOVE_COLOR}
				dashSize={0.02}
				dashed
				depthTest={false}
				gapSize={0.012}
				lineWidth={2}
				points={ghostEdges}
				raycast={ignoreRaycast}
				renderOrder={10}
				segments
			/>
			<Line
				color={CORNER_MOVE_COLOR}
				depthTest={false}
				lineWidth={2}
				points={linePoints}
				raycast={ignoreRaycast}
				renderOrder={10}
			/>
		</group>
	);
}

export default CornerMovePreview;

// --- UTILS ---

function ignoreRaycast(): void {
	// NOTE: The preview must never be hit, so it doesn't block the raycasts of the target
}
