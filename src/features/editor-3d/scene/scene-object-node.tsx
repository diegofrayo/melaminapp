import { useEffect, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";

import { editorCommands, editorQueries, useIsMovingModeActive, useIsSnapTarget } from "../api";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { useMoveInteraction } from "../interactions/move/use-move-interaction";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import { SCENE_OBJECT_ID_KEY } from "./scene-object-node.constants";

type SceneObjectNodeProps = {
	isSelected: boolean;
	object: SceneObject;
};

// Places any registered object in the scene and handles the interactions shared by all of them
function SceneObjectNode({ object, isSelected }: SceneObjectNodeProps): React.ReactElement {
	// --- STATES & REFS ---
	const [isHovered, setIsHovered] = useState(false);

	// --- HOOKS ---
	const { handleClick, handlePointerDown } = useMoveInteraction(object);
	const isMovingModeActive = useIsMovingModeActive();
	const isSnapTarget = useIsSnapTarget(object.id);

	// --- COMPUTED STATES ---
	const { Component } = getObjectDefinition(object.type);
	// NOTE: "move" only where a drag moves the object, "pointer" where a click just selects it
	const hoverCursor = isMovingModeActive && isSelected ? "move" : "pointer";

	// --- HANDLERS ---
	// NOTE: A double click selects only this object, even if it belongs to a group, to edit it alone,
	//       and starts renaming it in the objects list
	function handleDoubleClick(event: ThreeEvent<MouseEvent>): void {
		event.stopPropagation();

		// NOTE: With the "Medir" tool active, both clicks are measuring clicks, and in the placement mode
		//       placing ones
		if (editorQueries.isMeasureToolActive() || editorQueries.isPlacementActive()) return;

		editorCommands.selectObject(object.id, { mode: "single" });

		editorCommands.startObjectRename(object.id);
	}

	function handlePointerOver(event: ThreeEvent<PointerEvent>): void {
		event.stopPropagation();
		setIsHovered(true);
	}

	function handlePointerOut(): void {
		setIsHovered(false);
	}

	// --- EFFECTS ---
	// NOTE: Unlike drei's `useCursor`, it also updates the cursor when it changes while hovering
	//       (e.g. toggling the moving mode or selecting the object)
	useEffect(
		function updateHoverCursor() {
			if (!isHovered) return;

			document.body.style.cursor = hoverCursor;

			return (): void => {
				document.body.style.cursor = "auto";
			};
		},
		[isHovered, hoverCursor],
	);

	return (
		<group
			position={vectorToSceneUnits(object.position)}
			rotation={vectorToRadians(object.rotation)}
			userData={{ [SCENE_OBJECT_ID_KEY]: object.id }}
			onClick={handleClick}
			onDoubleClick={handleDoubleClick}
			onPointerDown={handlePointerDown}
			onPointerOut={handlePointerOut}
			onPointerOver={handlePointerOver}
		>
			<Component
				isSelected={isSelected}
				isSnapTarget={isSnapTarget}
				object={object}
			/>
		</group>
	);
}

export default SceneObjectNode;
