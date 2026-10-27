import { editorCommands } from "../../api";
import { snapEdges, type SnapPlane } from "../../core/object-snapping";
import { DRAG_SNAP_STEP_MM, snapToStep } from "../../core/snapping";
import { getSymmetricResizeExtent } from "../../core/symmetric-resize";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { setSnapGuides } from "../../store/interaction-store";
import { MIN_SIZE_MM } from "./resize.constants";

type ApplyResizeDragParams = {
	axis: Axis;

	// Box of the objects when the drag started
	box: AxisAlignedBox;

	// Distance (in millimeters) the dragged face moved outwards since the drag started
	distance: number;

	nativeEvent: PointerEvent;
	objectIds: string[];

	// What the moving face snaps to, read once when the drag starts
	otherBoxes: AxisAlignedBox[];
	planes: SnapPlane[];

	// Face being dragged
	side: 1 | -1;
};

// Applies one move of a resize drag along a single axis, shared by the face and corner handles.
// The moving face snaps to other objects' faces and guide planes (`snapEdges`), else the size snaps to
// the 10 mm grid; Alt turns snapping off. Ctrl/⌘ resizes a single object on both sides (read on every
// move, so it can be pressed or released mid-drag). The snap guides are left set; the caller clears
// them when the drag ends.
export function applyResizeDrag({
	axis,
	box,
	distance,
	nativeEvent,
	objectIds,
	otherBoxes,
	planes,
	side,
}: ApplyResizeDragParams): void {
	const isSnappingEnabled = !nativeEvent.altKey;
	const startSize = box.max[axis] - box.min[axis];
	const rawSize = startSize + distance;
	const { guides, offsets } = isSnappingEnabled
		? snapEdges({
				box,
				edges: [
					{
						axis,
						side: side === 1 ? "max" : "min",
						value: side === 1 ? box.min[axis] + rawSize : box.max[axis] - rawSize,
					},
				],
				otherBoxes,
				planes,
			})
		: { guides: [], offsets: {} };
	const objectOffset = offsets[axis];
	let size = Math.round(rawSize);

	if (objectOffset !== undefined) size = rawSize + objectOffset * side;
	else if (isSnappingEnabled) size = startSize + snapToStep(distance, DRAG_SNAP_STEP_MM);

	setSnapGuides(guides);

	if (objectIds.length === 1 && (nativeEvent.ctrlKey || nativeEvent.metaKey)) {
		const extent = getSymmetricResizeExtent({
			axis,
			extent: { min: box.min[axis], max: box.max[axis] },
			minSize: MIN_SIZE_MM,
			offset: size - startSize,
			side,
		});

		editorCommands.resizeObjects(objectIds, {
			axis,
			min: extent.min,
			side,
			size: extent.max - extent.min,
		});
		return;
	}

	editorCommands.resizeObjects(objectIds, { axis, side, size: Math.max(MIN_SIZE_MM, size) });
}
