import { Line } from "@react-three/drei";

import { BOX_EDGE_INDEXES, getBoxVertices } from "../core/box-anchors";
import type { AxisAlignedBox } from "../core/types";
import { vectorToSceneUnits } from "../core/units";

const SELECTION_BOX_COLOR = "#0ea5e9";

// NOTE: Small margin so the outline doesn't overlap the edges of the objects
const MARGIN_MM = 8;

type SelectionBoxProps = {
	box: AxisAlignedBox;
};

// Dashed outline around a group or a set of selected objects
function SelectionBox({ box }: SelectionBoxProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const vertices = getBoxVertices({
		min: { x: box.min.x - MARGIN_MM, y: box.min.y - MARGIN_MM, z: box.min.z - MARGIN_MM },
		max: { x: box.max.x + MARGIN_MM, y: box.max.y + MARGIN_MM, z: box.max.z + MARGIN_MM },
	}).map(vectorToSceneUnits);
	const edges = BOX_EDGE_INDEXES.flatMap(([from, to]) => [vertices[from], vertices[to]]).filter(
		(vertex) => vertex !== undefined,
	);

	return (
		<Line
			color={SELECTION_BOX_COLOR}
			dashSize={0.025}
			dashed
			gapSize={0.015}
			lineWidth={1.5}
			points={edges}
			segments
		/>
	);
}

export default SelectionBox;
