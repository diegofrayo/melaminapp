import * as THREE from "three";

import { editorCommands, editorQueries } from "../../api";
import { getCornerResizeExtent } from "../../core/corner-resize";
import type { Axis, AxisAlignedBox } from "../../core/types";
import { mmToSceneUnits } from "../../core/units";
import { getObjectBox } from "../../objects/registry";
import { getDistanceAlongAxis, intersectRayWithPlane } from "../ray-math";
import type { DragMoveEvent } from "../use-drag-interaction";
import { MIN_SIZE_MM } from "./resize.constants";

// Face of each axis a box corner is on
export type CornerSides = Record<Axis, 1 | -1>;

type DragAnchor = {
	// Box of the object when the anchor was set
	box: AxisAlignedBox;

	// Where the pointer was when the anchor was set: a point of the horizontal plane through the corner
	// (scene units), or a distance along the vertical axis through it (millimeters) while Shift is held
	start: THREE.Vector3 | number;
};

type CreateCornerResizeDragMoveParams = {
	objectId: string;
	resizableAxes: Axis[];
	sides: CornerSides;
};

// Returns the `onDragMove` of a corner handle drag. Without Shift the corner follows the pointer on the
// horizontal plane through it (width and depth); with Shift it moves only up and down (height). Ctrl/⌘
// resizes from the center. Switching Shift mid-drag re-anchors the drag at the current box and
// pointer, so nothing jumps.
export function createCornerResizeDragMove({
	objectId,
	resizableAxes,
	sides,
}: CreateCornerResizeDragMoveParams): (event: DragMoveEvent) => void {
	let anchor: DragAnchor | null = null;
	let isVertical = false;

	return function handleDragMove({ nativeEvent, ray }) {
		if (anchor === null || isVertical !== nativeEvent.shiftKey) {
			isVertical = nativeEvent.shiftKey;
			anchor = createAnchor({ isVertical, objectId, ray, sides });
		}

		if (anchor === null) return;

		const offsets = isVertical
			? getVerticalOffsets({ anchor, ray, sides })
			: getHorizontalOffsets({ anchor, ray, sides });

		if (offsets === null) return;

		const isSymmetric = nativeEvent.ctrlKey || nativeEvent.metaKey;
		const { box } = anchor;

		(Object.keys(offsets) as Axis[])
			.filter((axis) => resizableAxes.includes(axis))
			.forEach((axis) => {
				const extent = getCornerResizeExtent({
					axis,
					extent: { min: box.min[axis], max: box.max[axis] },
					isSymmetric,
					minSize: MIN_SIZE_MM,
					offset: Math.round(offsets[axis] ?? 0),
					side: sides[axis],
				});

				editorCommands.resizeObjects([objectId], {
					axis,
					min: extent.min,
					side: sides[axis],
					size: extent.max - extent.min,
				});
			});
	};
}

// --- UTILS ---

type CreateAnchorParams = {
	isVertical: boolean;
	objectId: string;
	ray: THREE.Ray;
	sides: CornerSides;
};

function createAnchor({ isVertical, objectId, ray, sides }: CreateAnchorParams): DragAnchor | null {
	const [object] = editorQueries.getObjects({ objectIds: [objectId] });

	if (!object) return null;

	const box = getObjectBox(object);
	const start = isVertical
		? getVerticalDistance({ box, ray, sides })
		: intersectRayWithPlane(ray, getCornerPlane({ box, sides }));

	return start === null ? null : { box, start };
}

type GetOffsetsParams = {
	anchor: DragAnchor;
	ray: THREE.Ray;
	sides: CornerSides;
};

// Distances (in millimeters) the corner moved outwards along each axis
type AxisOffsets = Partial<Record<Axis, number>>;

function getHorizontalOffsets({ anchor, ray, sides }: GetOffsetsParams): AxisOffsets | null {
	if (typeof anchor.start === "number") return null;

	const point = intersectRayWithPlane(ray, getCornerPlane({ box: anchor.box, sides }));

	if (point === null) return null;

	const delta = point.sub(anchor.start).divideScalar(mmToSceneUnits(1));

	return { x: delta.x * sides.x, z: delta.z * sides.z };
}

function getVerticalOffsets({ anchor, ray, sides }: GetOffsetsParams): AxisOffsets | null {
	if (typeof anchor.start !== "number") return null;

	return { y: getVerticalDistance({ box: anchor.box, ray, sides }) - anchor.start };
}

type CornerParams = {
	box: AxisAlignedBox;
	sides: CornerSides;
};

// Horizontal plane through the corner, in scene units
function getCornerPlane({ box, sides }: CornerParams): THREE.Plane {
	const cornerY = sides.y === 1 ? box.max.y : box.min.y;

	return new THREE.Plane(new THREE.Vector3(0, 1, 0), -mmToSceneUnits(cornerY));
}

type GetVerticalDistanceParams = CornerParams & { ray: THREE.Ray };

// Distance (in millimeters, outwards) along the vertical axis through the corner of the point closest
// to the ray
function getVerticalDistance({ box, ray, sides }: GetVerticalDistanceParams): number {
	const corner = new THREE.Vector3(
		sides.x === 1 ? box.max.x : box.min.x,
		sides.y === 1 ? box.max.y : box.min.y,
		sides.z === 1 ? box.max.z : box.min.z,
	).multiplyScalar(mmToSceneUnits(1));

	return (
		getDistanceAlongAxis({
			axisDirection: new THREE.Vector3(0, sides.y, 0),
			axisOrigin: corner,
			ray,
		}) / mmToSceneUnits(1)
	);
}
