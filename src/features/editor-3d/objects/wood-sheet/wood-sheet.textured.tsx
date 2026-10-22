import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { Edges, useTexture } from "@react-three/drei";
import { RepeatWrapping, SRGBColorSpace, type Texture } from "three";

import { mmToSceneUnits } from "../../core/units";
import type { SceneObjectComponentProps } from "../object-definition.types";
import WoodSheet from "./wood-sheet";
import {
	SELECTED_SHEET_OUTLINE_COLOR,
	SELECTED_SHEET_OUTLINE_WIDTH,
	SHEET_OUTLINE_COLOR,
	SHEET_OUTLINE_WIDTH,
	WOOD_GRAIN_TEXTURE_PATH,
} from "./wood-sheet.constants";
import {
	BOX_GEOMETRY_FACES,
	getFaceTextureTransform,
	type FaceTextureTransform,
} from "./wood-sheet.texture";
import type { WoodSheetObject } from "./wood-sheet.types";

// A wood sheet with the wood grain texture, tinted by its finish color, on its faces and on the edges
// the user textured. The plain sheet is shown while the texture is loading, so it never disappears.
function TexturedWoodSheet({
	object,
	isSelected,
	isSnapTarget,
}: SceneObjectComponentProps<WoodSheetObject>): React.ReactElement {
	return (
		<Suspense
			fallback={
				<WoodSheet
					isSelected={isSelected}
					isSnapTarget={isSnapTarget}
					object={object}
				/>
			}
		>
			<TexturedWoodSheetMesh
				isSelected={isSelected}
				isSnapTarget={isSnapTarget}
				object={object}
			/>
		</Suspense>
	);
}

export default TexturedWoodSheet;

// --- COMPONENTS ---

function TexturedWoodSheetMesh({
	object,
	isSelected,
}: SceneObjectComponentProps<WoodSheetObject>): React.ReactElement {
	// --- HOOKS ---
	const texture = useTexture(WOOD_GRAIN_TEXTURE_PATH);

	// --- COMPUTED STATES ---
	const { color, height, thickness, width } = object.props;
	const geometrySize: [number, number, number] = [
		mmToSceneUnits(width),
		mmToSceneUnits(height),
		mmToSceneUnits(thickness),
	];

	return (
		<mesh
			castShadow
			receiveShadow
		>
			<boxGeometry args={geometrySize} />
			{BOX_GEOMETRY_FACES.map((face, index) => {
				const transform = getFaceTextureTransform({ face, props: object.props });

				return (
					<SheetFaceMaterial
						// NOTE: Remounted when the texture is added or removed, because a material compiles
						//       its shader with or without a texture map
						key={`${face}-${transform === null ? "plain" : "textured"}`}
						color={color}
						index={index}
						texture={texture}
						transform={transform}
					/>
				);
			})}
			<Edges
				color={isSelected ? SELECTED_SHEET_OUTLINE_COLOR : SHEET_OUTLINE_COLOR}
				lineWidth={isSelected ? SELECTED_SHEET_OUTLINE_WIDTH : SHEET_OUTLINE_WIDTH}
			/>
		</mesh>
	);
}

type SheetFaceMaterialProps = {
	color: string;
	index: number;
	texture: Texture;

	// NOTE: `null` for a face with the plain color
	transform: FaceTextureTransform | null;
};

function SheetFaceMaterial({
	color,
	index,
	texture,
	transform,
}: SheetFaceMaterialProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const repeatX = transform?.repeat[0] ?? 1;
	const repeatY = transform?.repeat[1] ?? 1;
	const rotation = transform?.rotation ?? 0;
	const isTextured = transform !== null;

	// NOTE: Each face gets its own clone (they share the image) because the repeat and the rotation
	//       depend on the size and the grain direction of the face. The clone lives as long as the face
	//       is textured: creating one uploads the image to the GPU again, so it isn't recreated when the
	//       size or the grain direction change
	const faceTexture = useMemo(
		function createFaceTexture() {
			if (!isTextured) return null;

			return createGrainTexture(texture);
		},
		[isTextured, texture],
	);

	// --- EFFECTS ---
	// NOTE: Only the texture matrix depends on `repeat` and `rotation`, and three.js recomputes it on
	//       every render, so updating them in place doesn't upload the image again (no `needsUpdate`).
	//       A layout effect applies them before the next frame is rendered
	useLayoutEffect(
		function updateFaceTextureTransform() {
			if (faceTexture === null) return;

			setGrainTextureTransform({ faceTexture, repeatX, repeatY, rotation });
		},
		[faceTexture, repeatX, repeatY, rotation],
	);

	useEffect(
		function disposeFaceTexture() {
			return (): void => {
				faceTexture?.dispose();
			};
		},
		[faceTexture],
	);

	return (
		<meshStandardMaterial
			attach={`material-${index}`}
			color={color}
			map={faceTexture}
		/>
	);
}

// --- UTILS ---

// NOTE: `clone()` already marks the clone for upload (`Texture.copy` sets `needsUpdate`), so it isn't
//       set again here. Every property that is part of the GPU texture (color space, wrapping) is set
//       before the first render, so the image is uploaded once per clone
function createGrainTexture(texture: Texture): Texture {
	const faceTexture = texture.clone();

	faceTexture.colorSpace = SRGBColorSpace;
	faceTexture.wrapS = RepeatWrapping;
	faceTexture.wrapT = RepeatWrapping;
	faceTexture.center.set(0.5, 0.5);

	return faceTexture;
}

// NOTE: The clone is a three.js object owned by this face, not React state, so it's mutated in place
//       from the layout effect through this helper
type SetGrainTextureTransformParams = {
	faceTexture: Texture;
	repeatX: number;
	repeatY: number;
	rotation: number;
};

function setGrainTextureTransform({
	faceTexture,
	repeatX,
	repeatY,
	rotation,
}: SetGrainTextureTransformParams): void {
	faceTexture.repeat.set(repeatX, repeatY);
	faceTexture.rotation = rotation;
}
