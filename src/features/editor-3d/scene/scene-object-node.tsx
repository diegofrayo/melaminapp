import { useState } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";

import { editorCommands } from "../api";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { useMoveInteraction } from "../interactions/move/use-move-interaction";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";

type SceneObjectNodeProps = {
	isSelected: boolean;
	object: SceneObject;
};

// Places any registered object in the scene and handles the interactions shared by all of them
function SceneObjectNode({ object, isSelected }: SceneObjectNodeProps): React.ReactElement {
	// --- STATES & REFS ---
	const [isHovered, setIsHovered] = useState(false);

	// --- HOOKS ---
	const { handlePointerDown } = useMoveInteraction(object);
	useCursor(isHovered, "grab");

	// --- COMPUTED STATES ---
	const { Component, isRenamedOnDoubleClick } = getObjectDefinition(object.type);

	// --- HANDLERS ---
	// NOTE: A double click selects only this object, even if it belongs to a group, to edit it alone
	function handleDoubleClick(event: ThreeEvent<MouseEvent>): void {
		event.stopPropagation();
		editorCommands.selectObject(object.id, { mode: "single" });

		if (isRenamedOnDoubleClick === true) editorCommands.startObjectRename(object.id);
	}

	function handlePointerOver(event: ThreeEvent<PointerEvent>): void {
		event.stopPropagation();
		setIsHovered(true);
	}

	function handlePointerOut(): void {
		setIsHovered(false);
	}

	return (
		<group
			position={vectorToSceneUnits(object.position)}
			rotation={vectorToRadians(object.rotation)}
			onDoubleClick={handleDoubleClick}
			onPointerDown={handlePointerDown}
			onPointerOut={handlePointerOut}
			onPointerOver={handlePointerOver}
		>
			<Component
				isSelected={isSelected}
				object={object}
			/>
		</group>
	);
}

export default SceneObjectNode;
