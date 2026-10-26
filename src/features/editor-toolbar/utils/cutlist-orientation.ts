import {
	getAxisMapping,
	type Axis,
	type GrainDirection,
	type SheetEdge,
	type Vector3,
} from "~/features/editor-3d";

type OrientSheetParams = {
	// Whether each edge has a textured finish, named after the sheet's own (unrotated) sides
	edges: Record<SheetEdge, boolean>;
	grainDirection: GrainDirection;
	height: number;
	rotation: Vector3;
	width: number;
};

type OrientSheetReturn = {
	// Base and Altura of the cutlist, in millimeters
	base: number;
	height: number;
	// NOTE: Renamed after Base and Altura: `top`/`bottom` are the edges along Base (A1/A2), and
	//       `left`/`right` the ones along Altura (B1/B2)
	edges: Record<SheetEdge, boolean>;
	// `horizontal` runs along Base, `vertical` along Altura
	grainDirection: GrainDirection;
};

// Sizes, edges and grain of a sheet as it's placed in the scene, leaving out the axis of its thickness:
// Base is its size along X (or along Z for a side panel, whose thickness is on X), and Altura its size
// along Y (or along Z for a sheet lying flat, whose thickness is on Y). When Base ends up being the
// sheet's own height, the sizes swap, and so do its edges and grain direction.
export function orientSheet({
	edges,
	grainDirection,
	height,
	rotation,
	width,
}: OrientSheetParams): OrientSheetReturn {
	if (getBaseLocalAxis(rotation) === "x") return { base: width, height, edges, grainDirection };

	return {
		base: height,
		height: width,
		edges: { bottom: edges.right, left: edges.top, right: edges.bottom, top: edges.left },
		grainDirection: grainDirection === "vertical" ? "horizontal" : "vertical",
	};
}

// --- UTILS ---

// Axis of the sheet (x = width, y = height) that ends up as Base
// NOTE: `getAxisMapping` gives, for every world axis, the sheet's axis aligned with it. The thickness
//       (the sheet's z axis) is on the world x axis for a side panel, so Base is then the depth (world z).
function getBaseLocalAxis(rotation: Vector3): Axis {
	const axisMapping = getAxisMapping(rotation);

	return axisMapping.x === "z" ? axisMapping.z : axisMapping.x;
}
