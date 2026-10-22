import type { Interval } from "./stretch";
import { getSymmetricResizeExtent } from "./symmetric-resize";
import type { Axis } from "./types";

type GetCornerResizeExtentParams = {
	axis: Axis;

	// Extent of the object along the axis when the drag started (or was re-anchored)
	extent: Interval;

	// Whether the opposite face moves the same distance the other way (Ctrl/⌘), keeping the center
	isSymmetric: boolean;

	// Minimum length of the new extent
	minSize: number;

	// Distance (in millimeters) the corner moved outwards along the axis. Negative when it moved inwards.
	offset: number;

	// Face of the axis the dragged corner is on
	side: 1 | -1;
};

// Returns the new extent along one axis of a corner resize. By default the opposite face stays in
// place; with `isSymmetric` it mirrors the dragged face (see `getSymmetricResizeExtent`, including its
// floor rule on the Y axis).
export function getCornerResizeExtent({
	axis,
	extent,
	isSymmetric,
	minSize,
	offset,
	side,
}: GetCornerResizeExtentParams): Interval {
	if (isSymmetric) return getSymmetricResizeExtent({ axis, extent, minSize, offset, side });

	const size = Math.max(minSize, extent.max - extent.min + offset);

	if (side === 1) return { min: extent.min, max: extent.min + size };

	return { min: extent.max - size, max: extent.max };
}
