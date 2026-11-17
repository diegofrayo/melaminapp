"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";

import { Box } from "~/components/primitive";

import { editorCommands, useSceneGroups, useSceneObjects, useSelectedObjectIds } from "../api";
import SceneEnvironment from "./scene-environment";
import { CAMERA_SETTINGS } from "./scene-environment.constants";
import ViewerActionGroup from "./viewer-action-group";
import { ViewerMarkersContainerContext } from "./viewer-markers-container";
import ViewerObject from "./viewer-object";
import ViewerObjectDetails from "./viewer-object-details";
import ZoomButtons from "./zoom-buttons";

// Read-only 3D view: the camera can be moved and an object can be selected to read its properties, but
// nothing in the scene can be changed.
// NOTE: It's separate from `EditorCanvas` on purpose: the shortcuts, the shared object handlers and the
//       interaction controllers aren't mounted here, so the selection is the only thing input can change in
//       the scene. Opening a door or a drawer (see docs/specs/object-actions.md) only moves what's drawn
function ViewerCanvas(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const selectedObjectIds = useSelectedObjectIds();

	// --- STATES & REFS ---
	// NOTE: Where the action markers are rendered: the same box as the canvas, so their positions match it
	const markersContainerRef = useRef<HTMLDivElement>(null);

	// --- COMPUTED STATES ---
	const selectedObject = objects.find((object) => selectedObjectIds.includes(object.id));
	// NOTE: The objects of a group with an action are rendered by its `ViewerActionGroup`, which moves them
	//       together
	const actionGroups = groups.filter((group) => group.action !== null);
	const actionGroupIds = new Set(actionGroups.map(({ id }) => id));
	const looseObjects = objects.filter(
		(object) => !object.isHidden && (object.groupId === null || !actionGroupIds.has(object.groupId)),
	);

	// --- HANDLERS ---
	// NOTE: R3F also calls it for `contextmenu`, which must not hide the properties
	function handlePointerMissed(event: MouseEvent): void {
		if (event.type === "contextmenu") return;

		editorCommands.clearSelection();
	}

	return (
		<Box
			ref={markersContainerRef}
			className="relative size-full overflow-hidden"
		>
			<Canvas
				camera={CAMERA_SETTINGS}
				shadows
				onPointerMissed={handlePointerMissed}
			>
				<ViewerMarkersContainerContext value={markersContainerRef}>
					<SceneEnvironment />
					{looseObjects.map((object) => (
						<ViewerObject
							key={object.id}
							isSelected={selectedObjectIds.includes(object.id)}
							object={object}
						/>
					))}
					{actionGroups.map((group) => (
						<ViewerActionGroup
							key={group.id}
							group={group}
							objects={objects.filter((object) => object.groupId === group.id)}
							selectedObjectIds={selectedObjectIds}
						/>
					))}
				</ViewerMarkersContainerContext>
			</Canvas>
			{selectedObject !== undefined && <ViewerObjectDetails object={selectedObject} />}
			<ZoomButtons />
		</Box>
	);
}

export default ViewerCanvas;
