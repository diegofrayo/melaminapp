import { Line } from "@react-three/drei";

import type { SnapGuide } from "../../core/object-snapping";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { vectorToSceneUnits } from "../../core/units";
import { useInteractionStore } from "../../store/interaction-store";

const GUIDE_COLOR = "#f97316";
const GUIDE_MARGIN_MM = 20;

type SnapGuidesProps = {
	// Box of the selected objects, the ones being dragged
	selectionBox: AxisAlignedBox | null;
};

// Outlines the plane where the dragged objects snapped to another one
function SnapGuides({ selectionBox }: SnapGuidesProps): React.ReactElement | null {
	// --- HOOKS ---
	const snapGuides = useInteractionStore((state) => state.snapGuides);

	// --- COMPUTED STATES ---
	// NOTE: Snaps to a plane (a guide line) are shown by the guide line itself (see `useIsSnapTarget`)
	const boxGuides = snapGuides.filter(isBoxSnapGuide);

	if (selectionBox === null || boxGuides.length === 0) return null;

	return (
		<group>
			{boxGuides.map((guide) => (
				<Line
					key={guide.axis}
					color={GUIDE_COLOR}
					dashSize={0.02}
					dashed
					depthTest={false}
					gapSize={0.012}
					lineWidth={2}
					points={getGuideOutline({ guide, selectedBox: selectionBox })}
					renderOrder={10}
				/>
			))}
		</group>
	);
}

export default SnapGuides;

// --- UTILS ---

type BoxSnapGuide = Extract<SnapGuide, { targetBox: AxisAlignedBox }>;

function isBoxSnapGuide(guide: SnapGuide): guide is BoxSnapGuide {
	return guide.kind !== "plane";
}

type GetGuideOutlineParams = {
	guide: BoxSnapGuide;
	selectedBox: AxisAlignedBox;
};

// - contact: rectangle on the snap plane covering both objects, which marks the seam between them
// - alignment: a single line along the top of the flush faces, which is enough and less noisy
function getGuideOutline({ guide, selectedBox }: GetGuideOutlineParams): [number, number, number][] {
	const getRange = (axis: Axis): [number, number] => [
		Math.min(selectedBox.min[axis], guide.targetBox.min[axis]) - GUIDE_MARGIN_MM,
		Math.max(selectedBox.max[axis], guide.targetBox.max[axis]) + GUIDE_MARGIN_MM,
	];
	const [firstAxis, secondAxis] = (["x", "y", "z"] as Axis[])
		.filter((axis) => axis !== guide.axis)
		.sort((a, b) => getRangeLength(getRange(b)) - getRangeLength(getRange(a))) as [Axis, Axis];
	const [firstMin, firstMax] = getRange(firstAxis);
	const [secondMin, secondMax] = getRange(secondAxis);
	const corners: [number, number][] =
		guide.kind === "contact"
			? [
					[firstMin, secondMin],
					[firstMax, secondMin],
					[firstMax, secondMax],
					[firstMin, secondMax],
					[firstMin, secondMin],
				]
			: [
					[firstMin, secondMax - GUIDE_MARGIN_MM],
					[firstMax, secondMax - GUIDE_MARGIN_MM],
				];

	return corners.map(([first, second]) =>
		vectorToSceneUnits({
			x: 0,
			y: 0,
			z: 0,
			[guide.axis]: guide.value,
			[firstAxis]: first,
			[secondAxis]: second,
		}),
	);
}

function getRangeLength([min, max]: [number, number]): number {
	return max - min;
}
