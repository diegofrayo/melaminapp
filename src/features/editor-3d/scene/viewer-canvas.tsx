"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";

import { Box } from "~/components/primitive";

import { editorCommands, useSceneObjects, useSelectedObjectIds } from "../api";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import SceneEnvironment from "./scene-environment";
import { CAMERA_SETTINGS } from "./scene-environment.constants";
import ViewerObjectDetails from "./viewer-object-details";
import ZoomButtons from "./zoom-buttons";

// NOTE: Larger than the drag threshold of the editor, because a finger moves a bit during a tap
const MAX_TAP_MOVEMENT_PX = 8;

// Read-only 3D view: the camera can be moved and an object can be selected to read its properties, but
// nothing in the scene can be changed.
// NOTE: It's separate from `EditorCanvas` on purpose: the shortcuts, the shared object handlers and the
//       interaction controllers aren't mounted here, so the selection is the only thing input can change
function ViewerCanvas(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObjectIds = useSelectedObjectIds();

	// --- COMPUTED STATES ---
	const selectedObject = objects.find((object) => selectedObjectIds.includes(object.id));

	// --- HANDLERS ---
	// NOTE: R3F also calls it for `contextmenu`, which must not hide the properties
	function handlePointerMissed(event: MouseEvent): void {
		if (event.type === "contextmenu") return;

		editorCommands.clearSelection();
	}

	return (
		<Box className="relative size-full overflow-hidden">
			<Canvas
				camera={CAMERA_SETTINGS}
				shadows
				onPointerMissed={handlePointerMissed}
			>
				<SceneEnvironment />
				{objects
					.filter((object) => !object.isHidden)
					.map((object) => (
						<ViewerObject
							key={object.id}
							isSelected={selectedObjectIds.includes(object.id)}
							object={object}
						/>
					))}
			</Canvas>
			{selectedObject !== undefined && <ViewerObjectDetails object={selectedObject} />}
			<ZoomButtons />
		</Box>
	);
}

export default ViewerCanvas;

// --- COMPONENTS ---

// => ViewerObject <=

type ViewerObjectProps = {
	isSelected: boolean;
	object: SceneObject;
};

function ViewerObject({ isSelected, object }: ViewerObjectProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { Component } = getObjectDefinition(object.type);

	// --- HANDLERS ---
	// NOTE: Always only this object, even if it belongs to a group, and a drag only orbits the camera
	function handleClick(event: ThreeEvent<MouseEvent>): void {
		event.stopPropagation();

		if (event.delta > MAX_TAP_MOVEMENT_PX) return;

		editorCommands.selectObject(object.id, { mode: "single" });
	}

	return (
		<group
			position={vectorToSceneUnits(object.position)}
			rotation={vectorToRadians(object.rotation)}
			onClick={handleClick}
		>
			<Component
				isSelected={isSelected}
				isSnapTarget={false}
				object={object}
			/>
		</group>
	);
}
