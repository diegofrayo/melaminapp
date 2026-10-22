import { translateBox } from "../../core/bounds";
import { snapEdges, type SnapGuide, type SnapPlane } from "../../core/object-snapping";
import { DRAG_SNAP_STEP_MM, snapToStep } from "../../core/snapping";
import type { Axis, AxisAlignedBox, Vector3 } from "../../core/types";

type ComputeSnappedPositionParams = {
	axes: Axis[];
	isSnappingEnabled: boolean;
	otherBoxes: AxisAlignedBox[];
	// Planes of the guide lines (see `SnapPlane`)
	planes: SnapPlane[];

	// Box and position of the object when the drag started
	startBox: AxisAlignedBox;
	startPosition: Vector3;

	// Position following the pointer exactly, before snapping
	rawPosition: Vector3;
};

type ComputeSnappedPositionReturn = {
	guides: SnapGuide[];
	position: Vector3;
};

// Snaps the dragged position on the given axes. Snapping to other objects and planes takes priority;
// the axes that didn't snap to any object fall back to the grid.
export function computeSnappedPosition({
	axes,
	isSnappingEnabled,
	otherBoxes,
	planes,
	rawPosition,
	startBox,
	startPosition,
}: ComputeSnappedPositionParams): ComputeSnappedPositionReturn {
	const rawBox = translateBox(startBox, {
		x: rawPosition.x - startPosition.x,
		y: rawPosition.y - startPosition.y,
		z: rawPosition.z - startPosition.z,
	});
	const { guides, offsets } = isSnappingEnabled
		? snapEdges({
				box: rawBox,
				edges: axes.flatMap((axis) => [
					{ axis, side: "min" as const, value: rawBox.min[axis] },
					{ axis, side: "max" as const, value: rawBox.max[axis] },
				]),
				otherBoxes,
				planes,
			})
		: { guides: [], offsets: {} };
	const position = { ...rawPosition };

	for (const axis of axes) {
		const objectOffset = offsets[axis];

		if (objectOffset !== undefined) {
			position[axis] = rawPosition[axis] + objectOffset;
		} else if (isSnappingEnabled) {
			position[axis] =
				startPosition[axis] + snapToStep(rawPosition[axis] - startPosition[axis], DRAG_SNAP_STEP_MM);
		} else {
			position[axis] = Math.round(rawPosition[axis]);
		}
	}

	return { guides, position };
}
