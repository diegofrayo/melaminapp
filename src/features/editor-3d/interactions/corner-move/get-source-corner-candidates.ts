import { getUnionBox } from "../../core/bounds";
import { getBoxCorners } from "../../core/box-anchors";
import type { Vector3 } from "../../core/types";
import { getObjectBox, isGuideObject } from "../../objects/registry";
import type { SceneObject } from "../../objects/scene-object.types";

type GetSourceCornerCandidatesParams = {
	// `null` when no selected object is under the pointer
	hoveredObject: SceneObject | null;
	selectedObjects: SceneObject[];
};

// Corners that can be picked as the source of a corner move (in millimeters): the corners of the box
// of the hovered object and, when more than one object is selected (a group or a multi-selection), the
// corners of the box of the whole selection. Each point appears once. Guides are ignored, because they
// can't be moved.
export function getSourceCornerCandidates({
	hoveredObject,
	selectedObjects: allSelectedObjects,
}: GetSourceCornerCandidatesParams): Vector3[] {
	const selectedObjects = allSelectedObjects.filter((object) => !isGuideObject(object));
	const objectCorners = hoveredObject === null ? [] : getBoxCorners(getObjectBox(hoveredObject));

	if (selectedObjects.length <= 1) return objectCorners;

	const selectionCorners = getBoxCorners(getUnionBox(selectedObjects.map(getObjectBox)));

	return [
		...objectCorners,
		...selectionCorners.filter(
			(corner) => !objectCorners.some((point) => arePointsEqual(point, corner)),
		),
	];
}

export function arePointsEqual(pointA: Vector3 | null, pointB: Vector3 | null): boolean {
	if (pointA === null || pointB === null) return pointA === pointB;

	return pointA.x === pointB.x && pointA.y === pointB.y && pointA.z === pointB.z;
}
