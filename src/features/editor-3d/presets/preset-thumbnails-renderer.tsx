"use client";

import { Suspense, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3 as ThreeVector3 } from "three";

import cn from "@diegofrayo-pkg/cn";

import { Box } from "~/components/primitive";

import { editorCommands, usePendingThumbnailPreset } from "../api";
import { getObjectsBox } from "../api/utils";
import type { AxisAlignedBox } from "../core/types";
import { mmToSceneUnits, vectorToRadians, vectorToSceneUnits } from "../core/units";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import { WOOD_GRAIN_TEXTURE_PATH } from "../objects/wood-sheet/wood-sheet.constants";
import { CAMERA_SETTINGS, SCENE_BACKGROUND_COLOR } from "../scene/scene-environment.constants";
import type { Preset } from "./preset-catalog";

// NOTE: Twice the size of the cards of the modal, so the images stay sharp
const THUMBNAIL_WIDTH_PX = 480;
const THUMBNAIL_HEIGHT_PX = 360;

// Renders the presets without a still image yet, one at a time, in a single canvas out of the screen, and
// then removes the canvas. A single one because browsers limit the 3D views open at the same time.
function PresetThumbnailsRenderer(): React.ReactElement | null {
	// --- HOOKS ---
	const preset = usePendingThumbnailPreset();

	if (preset === null) return null;

	return (
		<Box
			aria-hidden
			className={presetThumbnailsRendererStyles.container}
			style={{ height: THUMBNAIL_HEIGHT_PX, width: THUMBNAIL_WIDTH_PX }}
		>
			{/* NOTE: The image is captured right after rendering it by hand, so no render loop is needed */}
			<Canvas
				dpr={1}
				frameloop="never"
			>
				<color
					args={[SCENE_BACKGROUND_COLOR]}
					attach="background"
				/>
				<hemisphereLight args={["#ffffff", "#d4d4d8", 2]} />
				<directionalLight
					intensity={2}
					position={[3, 5, 2]}
				/>
				<directionalLight
					intensity={0.8}
					position={[-3, 2, -2]}
				/>
				<Suspense fallback={null}>
					<PresetThumbnailScene
						key={preset.id}
						preset={preset}
					/>
				</Suspense>
			</Canvas>
		</Box>
	);
}

// --- STYLES ---

const presetThumbnailsRendererStyles = {
	container: cn("pointer-events-none fixed top-0 -left-[9999px]"),
};

export default PresetThumbnailsRenderer;

// --- COMPONENTS ---

// => PresetThumbnailScene <=

type PresetThumbnailSceneProps = {
	preset: Preset;
};

function PresetThumbnailScene({ preset }: PresetThumbnailSceneProps): React.ReactElement {
	// --- HOOKS ---
	// NOTE: It suspends until the wood texture is loaded, so the sheets below never render their plain
	//       fallback and the image always has the real look
	useTexture(WOOD_GRAIN_TEXTURE_PATH);
	const get = useThree((state) => state.get);

	// --- EFFECTS ---
	useEffect(
		function captureThumbnail() {
			const { gl, scene } = get();

			gl.render(scene, createFramingCamera(getObjectsBox(preset.objects)));
			editorCommands.setPresetThumbnail(preset.id, gl.domElement.toDataURL("image/png"));
		},
		[get, preset],
	);

	return (
		<group>
			{preset.objects.map((object) => (
				<PresetObject
					key={object.id}
					object={object}
				/>
			))}
		</group>
	);
}

// => PresetObject <=

type PresetObjectProps = {
	object: SceneObject;
};

function PresetObject({ object }: PresetObjectProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { Component } = getObjectDefinition(object.type);

	return (
		<group
			position={vectorToSceneUnits(object.position)}
			rotation={vectorToRadians(object.rotation)}
		>
			<Component
				isSelected={false}
				isSnapTarget={false}
				object={object}
			/>
		</group>
	);
}

// --- UTILS ---

// Camera with the direction of the initial view of the editor, as far as needed to fit the whole box
function createFramingCamera(box: AxisAlignedBox): PerspectiveCamera {
	const { far, fov, near, position } = CAMERA_SETTINGS;
	const aspect = THUMBNAIL_WIDTH_PX / THUMBNAIL_HEIGHT_PX;
	const camera = new PerspectiveCamera(fov, aspect, near, far);
	const center = new ThreeVector3(
		mmToSceneUnits((box.min.x + box.max.x) / 2),
		mmToSceneUnits((box.min.y + box.max.y) / 2),
		mmToSceneUnits((box.min.z + box.max.z) / 2),
	);
	const radius = mmToSceneUnits(
		Math.hypot(box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z) / 2,
	);
	const halfVerticalFov = MathUtils.degToRad(fov) / 2;
	const halfHorizontalFov = Math.atan(Math.tan(halfVerticalFov) * aspect);
	const distance = radius / Math.sin(Math.min(halfVerticalFov, halfHorizontalFov));

	camera.position.copy(new ThreeVector3(...position).normalize().multiplyScalar(distance).add(center));
	camera.lookAt(center);

	return camera;
}
