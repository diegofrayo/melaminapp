import { useSceneObjects, useSelectedObject } from "../api";
import ResizeHandles from "../interactions/resize/resize-handles";
import SnapGuides from "../interactions/snapping/snap-guides";
import { getObjectBox } from "../objects/registry";
import SceneObjectNode from "./scene-object-node";
import SelectionDimensions from "./selection-dimensions";

function SceneObjects(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObject = useSelectedObject();

	return (
		<group>
			{objects.map((object) => (
				<SceneObjectNode
					key={object.id}
					isSelected={object.id === selectedObject?.id}
					object={object}
				/>
			))}
			{selectedObject !== null && (
				<>
					<ResizeHandles object={selectedObject} />
					<SelectionDimensions box={getObjectBox(selectedObject)} />
				</>
			)}
			<SnapGuides />
		</group>
	);
}

export default SceneObjects;
