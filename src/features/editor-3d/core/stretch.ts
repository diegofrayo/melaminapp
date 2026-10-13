// Range of coordinates (in millimeters) along a single axis
export type Interval = {
	min: number;
	max: number;
};

// NOTE: Minimum length (in millimeters) the stretchable parts can shrink to, so resizable objects
//       never end up with a zero or negative size
const MIN_STRETCHABLE_LENGTH_MM = 1;

type CreateStretchMappingParams = {
	// Extent of the whole set of objects along the axis
	extent: Interval;

	// Parts of the extent that keep their length (e.g. the thickness of a side panel)
	rigidIntervals: Interval[];

	// Face being moved. The opposite face stays in place.
	side: 1 | -1;

	// New length of the extent
	size: number;
};

// Returns a function that maps a coordinate of the extent to its new value after resizing it.
// The rigid parts keep their length and the rest of the space stretches proportionally, so a
// cabinet keeps the thickness of its panels while its shelves grow, and its inner dividers stay
// at the same relative position. Returns `null` when there is nothing that can stretch.
export function createStretchMapping({
	extent,
	rigidIntervals,
	side,
	size,
}: CreateStretchMappingParams): ((value: number) => number) | null {
	const rigidParts = mergeIntervals(
		rigidIntervals
			.map((interval) => ({
				min: Math.max(interval.min, extent.min),
				max: Math.min(interval.max, extent.max),
			}))
			.filter((interval) => interval.max > interval.min),
	);
	const rigidLength = rigidParts.reduce((total, part) => total + part.max - part.min, 0);
	const stretchableLength = extent.max - extent.min - rigidLength;

	if (stretchableLength <= 0) return null;

	const ratio = Math.max(MIN_STRETCHABLE_LENGTH_MM, size - rigidLength) / stretchableLength;
	const newSize = rigidLength + stretchableLength * ratio;
	const newMin = side === 1 ? extent.min : extent.max - newSize;

	return function mapValue(value) {
		const rigidLengthBefore = rigidParts.reduce(
			(total, part) => total + Math.max(0, Math.min(value, part.max) - part.min),
			0,
		);
		const stretchableLengthBefore = value - extent.min - rigidLengthBefore;

		return newMin + rigidLengthBefore + stretchableLengthBefore * ratio;
	};
}

// --- UTILS ---

function mergeIntervals(intervals: Interval[]): Interval[] {
	const sortedIntervals = [...intervals].sort((a, b) => a.min - b.min);

	return sortedIntervals.reduce<Interval[]>((merged, interval) => {
		const last = merged.at(-1);

		if (last !== undefined && interval.min <= last.max) {
			last.max = Math.max(last.max, interval.max);
			return merged;
		}

		merged.push({ ...interval });
		return merged;
	}, []);
}
