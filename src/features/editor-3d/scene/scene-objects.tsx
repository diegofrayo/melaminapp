import { useSceneObjects, useSelectedObject } from "../api";
import ResizeHandles from "../interactions/resize/resize-handles";
import SceneObjectNode from "./scene-object-node";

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
			{selectedObject !== null && <ResizeHandles object={selectedObject} />}
		</group>
	);
}

export default SceneObjects;
