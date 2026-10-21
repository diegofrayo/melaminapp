import type * as THREE from "three";

import { editorQueries, type HoveredSourceCorner } from "../../api";
import type { Vector3 } from "../../core/types";
import { findClosestOnScreen, type ScreenContext } from "../point-snapping/screen-distance";
import { createPointerRaycaster, findObjectFaceHit } from "../scene-raycast";
import { getSourceCornerCandidates } from "./get-source-corner-candidates";

type FindHoveredSourceCornerParams = ScreenContext & {
	// The current value, whose object is kept while the pointer is just outside it, near a corner
	previous: HoveredSourceCorner | null;
	scene: THREE.Scene;
};

// Source corner candidates near the pointer (see `getSourceCornerCandidates`):
// - Over a selected object: that object, with the candidate near the pointer, if any
// - Over empty space: the candidate near the pointer of the previously hovered object or of the box of
//   the whole selection, or `null` when none is near
// - Over an unselected object, or without a selection: `null`
// NOTE: Corners are on the outline of the objects, and the corners of the box of a group or a
//       multi-selection can even be in empty space, so they must be reachable from outside the objects
export function findHoveredSourceCorner({
	previous,
	scene,
	...screen
}: FindHoveredSourceCornerParams): HoveredSourceCorner | null {
	const selectedObjectIds = editorQueries.getSelectedObjectIds();
	const faceHit = findObjectFaceHit({ raycaster: createPointerRaycaster(screen), scene });
	const isOverSelectedObject = faceHit !== null && selectedObjectIds.includes(faceHit.objectId);

	if (faceHit !== null && !isOverSelectedObject) return null;

	const objectId = faceHit?.objectId ?? previous?.objectId ?? null;
	const selectedObjects = editorQueries.getObjects({ objectIds: selectedObjectIds });
	const hoveredObject = selectedObjects.find((object) => object.id === objectId) ?? null;
	const corner = findClosestOnScreen({
		candidates: getSourceCornerCandidates({ hoveredObject, selectedObjects }),
		screen,
		toPoint: toSelf,
	});

	if (!isOverSelectedObject && corner === null) return null;

	return { corner, objectId: hoveredObject?.id ?? null };
}

// --- UTILS ---

function toSelf(point: Vector3): Vector3 {
	return point;
}
