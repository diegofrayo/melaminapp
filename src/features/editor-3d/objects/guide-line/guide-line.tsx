import { Line } from "@react-three/drei";

import { vectorToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import {
	GUIDE_LINE_COLOR,
	GUIDE_LINE_DASH_SIZE,
	GUIDE_LINE_GAP_SIZE,
	SELECTED_GUIDE_LINE_COLOR,
	SNAPPED_GUIDE_LINE_COLOR,
} from "./guide-line.constants";
import type { GuideLineObject } from "./guide-line.types";
import { getGuideLineSegment } from "./guide-line.utils";

// A dashed line created by the "Medir" tool as a reference: horizontal and infinite along X at its
// height, or vertical from the floor up (see `GuideLineAxis`). Drawn in orange while the objects being
// dragged are snapped to it (see `getGuideLineSnapPlane`).
// NOTE: It's never hit by the pointer, so it can't be picked in the 3D view (guides are selected from
//       the objects list) and never blocks clicking the floor or the objects behind it
function GuideLine({
	isSelected,
	isSnapTarget,
	object,
}: SceneObjectComponentProps<GuideLineObject>): React.ReactElement {
	// --- COMPUTED STATES ---
	const points = getGuideLineSegment({ axis: object.props.axis, position: object.position }).map(
		vectorToSceneUnits,
	);

	return (
		<Line
			color={getColor({ isSelected, isSnapTarget })}
			dashSize={GUIDE_LINE_DASH_SIZE}
			dashed
			gapSize={GUIDE_LINE_GAP_SIZE}
			lineWidth={isSelected || isSnapTarget ? 2.5 : 1.5}
			points={points}
			raycast={ignoreRaycast}
		/>
	);
}

export default GuideLine;

// --- UTILS ---

type GetColorParams = {
	isSelected: boolean;
	isSnapTarget: boolean;
};

function getColor({ isSelected, isSnapTarget }: GetColorParams): string {
	if (isSnapTarget) return SNAPPED_GUIDE_LINE_COLOR;
	if (isSelected) return SELECTED_GUIDE_LINE_COLOR;

	return GUIDE_LINE_COLOR;
}

function ignoreRaycast(): void {
	// NOTE: See the NOTE of the component
}
