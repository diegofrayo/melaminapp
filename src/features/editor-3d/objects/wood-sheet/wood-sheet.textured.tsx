import { Suspense, useEffect, useMemo } from "react";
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
}: SceneObjectComponentProps<WoodSheetObject>): React.ReactElement {
	return (
		<Suspense
			fallback={
				<WoodSheet
					isSelected={isSelected}
					object={object}
				/>
			}
		>
			<TexturedWoodSheetMesh
				isSelected={isSelected}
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
	//       depend on the size and the grain direction of the face
	const faceTexture = useMemo(
		function createFaceTexture() {
			if (!isTextured) return null;

			return createGrainTexture({ repeatX, repeatY, rotation, texture });
		},
		[isTextured, repeatX, repeatY, rotation, texture],
	);

	// --- EFFECTS ---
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

type CreateGrainTextureParams = {
	repeatX: number;
	repeatY: number;
	rotation: number;
	texture: Texture;
};

function createGrainTexture({ repeatX, repeatY, rotation, texture }: CreateGrainTextureParams): Texture {
	const faceTexture = texture.clone();

	faceTexture.colorSpace = SRGBColorSpace;
	faceTexture.wrapS = RepeatWrapping;
	faceTexture.wrapT = RepeatWrapping;
	faceTexture.center.set(0.5, 0.5);
	faceTexture.rotation = rotation;
	faceTexture.repeat.set(repeatX, repeatY);
	faceTexture.needsUpdate = true;

	return faceTexture;
}
