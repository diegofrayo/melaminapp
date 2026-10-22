import type { Axis, AxisAlignedBox } from "./types";

// Maximum distance (in millimeters) at which an edge is pulled towards the edge of another object
export const OBJECT_SNAP_THRESHOLD_MM = 25;

// Objects further than this (in millimeters) on the other axes are ignored, so far away objects
// don't pull the dragged object towards them
const NEARBY_DISTANCE_MM = 300;

const AXES: Axis[] = ["x", "y", "z"];

// Infinite plane perpendicular to `axis` that dragged edges snap to, whatever the distance to it on the
// other axes (e.g. a guide line, see `getGuideLineSnapPlane`)
export type SnapPlane = {
	axis: Axis;

	// Coordinate of the plane, in millimeters
	value: number;

	// The object that defines the plane
	objectId: string;
};

export type SnapGuide =
	| {
			axis: Axis;

			// "contact" when the edge touches the opposite face of the target, "alignment" when both are flush
			kind: "contact" | "alignment";

			// Coordinate (in millimeters) of the plane where both edges meet
			value: number;

			// The object the dragged edge snapped to
			targetBox: AxisAlignedBox;
	  }
	| {
			axis: Axis;

			// The dragged edge snapped to a `SnapPlane`
			kind: "plane";
			value: number;
			objectId: string;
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
	planes?: SnapPlane[];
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
// Edges also snap to the given planes, at any distance on the other axes. On each axis the closest
// target wins, be it the edge of an object or a plane.
export function snapEdges({ box, edges, otherBoxes, planes = [] }: SnapEdgesParams): SnapEdgesReturn {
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

		for (const plane of planes.filter((item) => item.axis === axis)) {
			for (const edge of axisEdges) {
				const offset = plane.value - edge.value;

				if (Math.abs(offset) <= OBJECT_SNAP_THRESHOLD_MM && Math.abs(offset) < Math.abs(bestOffset)) {
					bestOffset = offset;
					bestGuide = { axis, kind: "plane", value: plane.value, objectId: plane.objectId };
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
