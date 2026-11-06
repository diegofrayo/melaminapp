"use client";

import { Canvas } from "@react-three/fiber";

import { Box } from "~/components/primitive";

import { useSceneObjects } from "../api";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import SceneEnvironment from "./scene-environment";
import { CAMERA_SETTINGS } from "./scene-environment.constants";
import ZoomButtons from "./zoom-buttons";

// Read-only 3D view: the camera can be moved, but nothing in the scene can be selected or changed.
// NOTE: It's separate from `EditorCanvas` on purpose: the shortcuts, the object handlers and the
//       interaction controllers aren't mounted here, so no input can reach an editor command
function ViewerCanvas(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();

	return (
		<Box className="relative size-full overflow-hidden">
			<Canvas
				camera={CAMERA_SETTINGS}
				shadows
			>
				<SceneEnvironment />
				{objects
					.filter((object) => !object.isHidden)
					.map((object) => (
						<ViewerObject
							key={object.id}
							object={object}
						/>
					))}
			</Canvas>
			<ZoomButtons />
		</Box>
	);
}

export default ViewerCanvas;

// --- COMPONENTS ---

// => ViewerObject <=

type ViewerObjectProps = {
	object: SceneObject;
};

function ViewerObject({ object }: ViewerObjectProps): React.ReactElement {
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
