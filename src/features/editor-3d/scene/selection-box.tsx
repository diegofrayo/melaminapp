import { Line } from "@react-three/drei";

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
	const { min, max } = {
		min: { x: box.min.x - MARGIN_MM, y: box.min.y - MARGIN_MM, z: box.min.z - MARGIN_MM },
		max: { x: box.max.x + MARGIN_MM, y: box.max.y + MARGIN_MM, z: box.max.z + MARGIN_MM },
	};
	const corners = [
		{ x: min.x, y: min.y, z: min.z },
		{ x: max.x, y: min.y, z: min.z },
		{ x: max.x, y: min.y, z: max.z },
		{ x: min.x, y: min.y, z: max.z },
		{ x: min.x, y: max.y, z: min.z },
		{ x: max.x, y: max.y, z: min.z },
		{ x: max.x, y: max.y, z: max.z },
		{ x: min.x, y: max.y, z: max.z },
	].map(vectorToSceneUnits);
	const edges = BOX_EDGES.flatMap(([from, to]) => [corners[from], corners[to]]).filter(
		(corner) => corner !== undefined,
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

// --- CONSTANTS ---

// Pairs of corner indexes: bottom face, top face and vertical edges
const BOX_EDGES: [number, number][] = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 0],
	[4, 5],
	[5, 6],
	[6, 7],
	[7, 4],
	[0, 4],
	[1, 5],
	[2, 6],
	[3, 7],
];
