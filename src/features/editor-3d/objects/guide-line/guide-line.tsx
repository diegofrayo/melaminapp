import { Line } from "@react-three/drei";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import {
	GUIDE_LINE_COLOR,
	GUIDE_LINE_DASH_SIZE,
	GUIDE_LINE_ELEVATION_MM,
	GUIDE_LINE_GAP_SIZE,
	GUIDE_LINE_HALF_LENGTH_MM,
	SELECTED_GUIDE_LINE_COLOR,
} from "./guide-line.constants";
import type { GuideLineObject } from "./guide-line.types";

// A dashed line on the floor, infinite along its axis, created by the "Medir" tool as a reference.
// NOTE: It's never hit by the pointer, so it can't be picked in the 3D view (guides are selected from
//       the objects list) and never blocks clicking the floor or the objects behind it
function GuideLine({
	isSelected,
	object,
}: SceneObjectComponentProps<GuideLineObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const halfLength = mmToSceneUnits(GUIDE_LINE_HALF_LENGTH_MM);
	const y = mmToSceneUnits(GUIDE_LINE_ELEVATION_MM);
	const isAlongX = object.props.axis === "x";

	return (
		<Line
			color={isSelected ? SELECTED_GUIDE_LINE_COLOR : GUIDE_LINE_COLOR}
			dashSize={GUIDE_LINE_DASH_SIZE}
			dashed
			gapSize={GUIDE_LINE_GAP_SIZE}
			lineWidth={isSelected ? 2.5 : 1.5}
			points={[
				isAlongX ? [-halfLength, y, 0] : [0, y, -halfLength],
				isAlongX ? [halfLength, y, 0] : [0, y, halfLength],
			]}
			raycast={ignoreRaycast}
		/>
	);
}

export default GuideLine;

// --- UTILS ---

function ignoreRaycast(): void {
	// NOTE: See the NOTE of the component
}
