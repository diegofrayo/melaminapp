import { useSceneObjects, useSelectedObjectIds, useSelection, type Selection } from "../api";
import { getUnionBox } from "../core/bounds";
import ResizeHandles from "../interactions/resize/resize-handles";
import SnapGuides from "../interactions/snapping/snap-guides";
import { getObjectBox } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import SceneObjectNode from "./scene-object-node";
import SelectionBox from "./selection-box";
import SelectionDimensions from "./selection-dimensions";

function SceneObjects(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObjectIds = useSelectedObjectIds();
	const selection = useSelection();

	// --- COMPUTED STATES ---
	const selectedObjects = getSelectedObjects(selection);
	const selectionBox =
		selectedObjects.length > 0 ? getUnionBox(selectedObjects.map(getObjectBox)) : null;
	const isSetOfObjectsSelected = selection.kind === "group" || selection.kind === "multiple";

	return (
		<group>
			{objects
				.filter((object) => !object.isHidden)
				.map((object) => (
					<SceneObjectNode
						key={object.id}
						isSelected={selectedObjectIds.includes(object.id)}
						object={object}
					/>
				))}
			{selection.kind === "object" && !selection.object.isHidden && (
				<ResizeHandles objects={[selection.object]} />
			)}
			{selection.kind === "group" && <ResizeHandles objects={selection.objects} />}
			{isSetOfObjectsSelected && selectionBox !== null && <SelectionBox box={selectionBox} />}
			{selectionBox !== null && <SelectionDimensions box={selectionBox} />}
			<SnapGuides selectionBox={selectionBox} />
		</group>
	);
}

export default SceneObjects;

// --- UTILS ---

function getSelectedObjects(selection: Selection): SceneObject[] {
	if (selection.kind === "none") return [];
	if (selection.kind === "object") return [selection.object];

	return selection.objects;
}
