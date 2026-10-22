import type { Interval } from "./stretch";
import type { Axis } from "./types";

type GetSymmetricResizeExtentParams = {
	axis: Axis;

	// Extent of the objects along the axis when the drag started
	extent: Interval;

	// Minimum length of the new extent
	minSize: number;

	// Distance (in millimeters) the dragged face moved outwards. Negative when it moved inwards.
	offset: number;

	// Face being dragged
	side: 1 | -1;
};

// Returns the new extent of a resize on both sides: the face opposite the dragged one moves the same
// distance the other way, so the center stays in place. On the Y axis the bottom never goes below the
// floor (or below where it already was, for an object that was already under it): when the top is
// dragged the bottom stops at the floor and the top keeps following the pointer, and when the bottom
// is dragged the whole resize stops there.
export function getSymmetricResizeExtent({
	axis,
	extent,
	minSize,
	offset,
	side,
}: GetSymmetricResizeExtentParams): Interval {
	// NOTE: Shrinking stops when the extent reaches `minSize`, which keeps it centered
	const clampedOffset = Math.max((minSize - (extent.max - extent.min)) / 2, offset);
	const newExtent = { min: extent.min - clampedOffset, max: extent.max + clampedOffset };
	const floor = Math.min(0, extent.min);

	if (axis !== "y" || newExtent.min >= floor) return newExtent;

	if (side === 1) return { min: floor, max: newExtent.max };

	return { min: floor, max: extent.max + (extent.min - floor) };
}
