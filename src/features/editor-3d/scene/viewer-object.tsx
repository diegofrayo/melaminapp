import type { ThreeEvent } from "@react-three/fiber";

import { getWoodSheetActionMotion } from "../actions/scene-action-motion";
import { editorCommands } from "../api";
import { vectorToRadians, vectorToSceneUnits } from "../core/units";
import { getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import ViewerActionTransform from "./viewer-action-transform";

// NOTE: Larger than the drag threshold of the editor, because a finger moves a bit during a tap
const MAX_TAP_MOVEMENT_PX = 8;

type ViewerObjectProps = {
	isSelected: boolean;
	object: SceneObject;
};

// An object of the viewer. A wood sheet with a door action opens around its hinge, in its own frame, so
// its rotation in the scene turns the door too.
function ViewerObject({ isSelected, object }: ViewerObjectProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { Component } = getObjectDefinition(object.type);
	const motion = object.type === "wood-sheet" ? getWoodSheetActionMotion(object) : null;
	const component = (
		<Component
			isSelected={isSelected}
			isSnapTarget={false}
			object={object}
		/>
	);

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
			{motion === null && component}
			{motion !== null && (
				<ViewerActionTransform
					kind="door"
					motion={motion}
				>
					{component}
				</ViewerActionTransform>
			)}
		</group>
	);
}

export default ViewerObject;
