import { WOOD_GRAIN_TILE_SIZE_MM } from "./wood-sheet.constants";
import type { SheetEdge, WoodSheetProps } from "./wood-sheet.types";

export type SheetFace = "back" | "front" | SheetEdge;

// NOTE: Same order as the material groups of a `BoxGeometry` (+x, -x, +y, -y, +z, -z)
export const BOX_GEOMETRY_FACES = [
	"right",
	"left",
	"top",
	"bottom",
	"front",
	"back",
] as const satisfies readonly SheetFace[];

export type FaceTextureTransform = {
	repeat: [number, number];
	rotation: number;
};

type GetFaceTextureTransformParams = {
	face: SheetFace;
	props: WoodSheetProps;
};

// How the grain texture is placed on a face of the sheet, or `null` when the face has the plain color.
// The texture image has the grain running along its v axis, so it's rotated 90° when the grain must
// run along the face's u axis, and repeated so one tile always measures `WOOD_GRAIN_TILE_SIZE_MM`.
export function getFaceTextureTransform({
	face,
	props,
}: GetFaceTextureTransformParams): FaceTextureTransform | null {
	if (isEdge(face) && !props.edges[face].isTextured) return null;

	const { u, v } = getFaceSize({ face, props });
	const uTiles = u / WOOD_GRAIN_TILE_SIZE_MM;
	const vTiles = v / WOOD_GRAIN_TILE_SIZE_MM;

	if (getGrainAxis({ face, props }) === "v") {
		return { repeat: [uTiles, vTiles], rotation: 0 };
	}

	// NOTE: After rotating, the texture's x repeat spans the face's v axis and its y repeat the u axis
	return { repeat: [vTiles, uTiles], rotation: Math.PI / 2 };
}

// --- UTILS ---

type FaceAxis = "u" | "v";

type FaceSize = Record<FaceAxis, number>;

// Size in millimeters of the face along its UV axes. In a `BoxGeometry`: the ±z faces map u→x and
// v→y, the ±y faces u→x and v→z, and the ±x faces u→z and v→y.
function getFaceSize({ face, props }: GetFaceTextureTransformParams): FaceSize {
	const { height, thickness, width } = props;

	if (face === "front" || face === "back") return { u: width, v: height };
	if (face === "top" || face === "bottom") return { u: width, v: thickness };

	return { u: thickness, v: height };
}

// UV axis the grain runs along, from the directions chosen in the sheet's own (unrotated) frame
function getGrainAxis({ face, props }: GetFaceTextureTransformParams): FaceAxis {
	// NOTE: `vertical` = along the height (y → v), `horizontal` = along the width (x → u)
	if (face === "front" || face === "back") return props.grainDirection === "vertical" ? "v" : "u";

	const isLengthwise = props.edges[face].grainDirection === "lengthwise";

	// NOTE: The top/bottom edges run along x (u), and across them is the thickness (z → v)
	if (face === "top" || face === "bottom") return isLengthwise ? "u" : "v";

	// NOTE: The left/right edges run along y (v), and across them is the thickness (z → u)
	return isLengthwise ? "v" : "u";
}

function isEdge(face: SheetFace): face is SheetEdge {
	return face !== "front" && face !== "back";
}
