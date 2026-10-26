import { getAxisMapping } from "../../core/bounds";
import type { Vector3 } from "../../core/types";
import type { GrainDirection, SheetEdge } from "./wood-sheet.types";

// How a sheet reads as it's placed in the scene, leaving out the axis of its thickness: Base (shown as
// Ancho in the inspector) is its size along X (or along Z for a side panel, whose thickness is on X),
// and Altura (Alto) its size along Y (or along Z for a sheet lying flat, whose thickness is on Y). When
// Base ends up being the sheet's own height, the sizes swap, and so do its edges and grain direction.
//
// NOTE: Every swap here is its own inverse, so the same functions turn stored props into placed values
//       (to display them) and placed values back into stored props (to save an edit)

// Whether the sheet's own height (local y) ends up as Base
// NOTE: `getAxisMapping` gives, for every world axis, the sheet's axis aligned with it. The thickness
//       (the sheet's z axis) is on the world x axis for a side panel, so Base is then the depth (world z).
export function isSheetSwappedByRotation(rotation: Vector3): boolean {
	const axisMapping = getAxisMapping(rotation);
	const baseLocalAxis = axisMapping.x === "z" ? axisMapping.z : axisMapping.x;

	return baseLocalAxis !== "x";
}

export function orientSheetEdges<TEdge>(
	edges: Record<SheetEdge, TEdge>,
	isSwapped: boolean,
): Record<SheetEdge, TEdge> {
	if (!isSwapped) return edges;

	return { bottom: edges.right, left: edges.top, right: edges.bottom, top: edges.left };
}

export function orientGrainDirection(
	grainDirection: GrainDirection,
	isSwapped: boolean,
): GrainDirection {
	if (!isSwapped) return grainDirection;

	return grainDirection === "vertical" ? "horizontal" : "vertical";
}

type OrientSheetParams<TEdge> = {
	// Named after the sheet's own (unrotated) sides
	edges: Record<SheetEdge, TEdge>;
	grainDirection: GrainDirection;
	height: number;
	rotation: Vector3;
	width: number;
};

type OrientSheetReturn<TEdge> = {
	// Base and Altura, in millimeters
	base: number;
	height: number;
	// NOTE: Renamed after Base and Altura: `top`/`bottom` are the edges along Base (A1/A2 in the
	//       cutlist), and `left`/`right` the ones along Altura (B1/B2)
	edges: Record<SheetEdge, TEdge>;
	// `horizontal` runs along Base, `vertical` along Altura
	grainDirection: GrainDirection;
};

// Sizes, edges and grain of a sheet as it's placed in the scene
export function orientSheet<TEdge>({
	edges,
	grainDirection,
	height,
	rotation,
	width,
}: OrientSheetParams<TEdge>): OrientSheetReturn<TEdge> {
	const isSwapped = isSheetSwappedByRotation(rotation);

	return {
		base: isSwapped ? height : width,
		height: isSwapped ? width : height,
		edges: orientSheetEdges(edges, isSwapped),
		grainDirection: orientGrainDirection(grainDirection, isSwapped),
	};
}
