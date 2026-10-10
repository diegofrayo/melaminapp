import type { Axis, AxisAlignedBox } from "./types";

// Maximum distance (in millimeters) at which an edge is pulled towards the edge of another object
export const OBJECT_SNAP_THRESHOLD_MM = 25;

// Objects further than this (in millimeters) on the other axes are ignored, so far away objects
// don't pull the dragged object towards them
const NEARBY_DISTANCE_MM = 300;

const AXES: Axis[] = ["x", "y", "z"];

export type SnapGuide = {
	axis: Axis;

	// "contact" when the edge touches the opposite face of the target, "alignment" when both are flush
	kind: "contact" | "alignment";

	// Coordinate (in millimeters) of the plane where both edges meet
	value: number;

	// The object the dragged edge snapped to
	targetBox: AxisAlignedBox;
};

export type MovingEdge = {
	axis: Axis;
	side: "min" | "max";

	// Coordinate of the edge (in millimeters) before snapping
	value: number;
};

type SnapEdgesParams = {
	// The dragged object, used to find which other objects are nearby
	box: AxisAlignedBox;
	edges: MovingEdge[];
	otherBoxes: AxisAlignedBox[];
};

type SnapEdgesReturn = {
	guides: SnapGuide[];

	// Offset to apply on every axis where an edge snapped
	offsets: Partial<Record<Axis, number>>;
};

// Finds, for each axis, the closest edge of a nearby object within the snap threshold.
// Matching edges covers both cases needed to build furniture:
// - contact: one face touching the opposite face of another board (min ↔ max)
// - alignment: faces flush with the same face of another board (min ↔ min, max ↔ max)
export function snapEdges({ box, edges, otherBoxes }: SnapEdgesParams): SnapEdgesReturn {
	const offsets: Partial<Record<Axis, number>> = {};
	const guides: SnapGuide[] = [];

	for (const axis of AXES) {
		const axisEdges = edges.filter((edge) => edge.axis === axis);
		const nearbyBoxes = otherBoxes.filter((otherBox) => isNearbyOnOtherAxes({ axis, box, otherBox }));
		let bestOffset = Number.POSITIVE_INFINITY;
		let bestGuide: SnapGuide | null = null;

		for (const otherBox of nearbyBoxes) {
			for (const edge of axisEdges) {
				for (const targetSide of ["min", "max"] as const) {
					const target = otherBox[targetSide][axis];
					const offset = target - edge.value;

					if (Math.abs(offset) <= OBJECT_SNAP_THRESHOLD_MM && Math.abs(offset) < Math.abs(bestOffset)) {
						bestOffset = offset;
						bestGuide = {
							axis,
							kind: targetSide === edge.side ? "alignment" : "contact",
							value: target,
							targetBox: otherBox,
						};
					}
				}
			}
		}

		if (bestGuide !== null) {
			offsets[axis] = bestOffset;
			guides.push(bestGuide);
		}
	}

	return { guides, offsets };
}

// --- UTILS ---

type IsNearbyOnOtherAxesParams = {
	axis: Axis;
	box: AxisAlignedBox;
	otherBox: AxisAlignedBox;
};

function isNearbyOnOtherAxes({ axis, box, otherBox }: IsNearbyOnOtherAxesParams): boolean {
	return AXES.filter((otherAxis) => otherAxis !== axis).every((otherAxis) => {
		const gap = Math.max(
			0,
			otherBox.min[otherAxis] - box.max[otherAxis],
			box.min[otherAxis] - otherBox.max[otherAxis],
		);

		return gap <= NEARBY_DISTANCE_MM;
	});
}
