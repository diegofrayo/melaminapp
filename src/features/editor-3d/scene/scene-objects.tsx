import { useSceneObjects, useSelectedObjectId } from "../api";
import SceneObjectNode from "./scene-object-node";

function SceneObjects(): React.ReactElement {
	// --- HOOKS ---
	const objects = useSceneObjects();
	const selectedObjectId = useSelectedObjectId();

	return (
		<group>
			{objects.map((object) => (
				<SceneObjectNode
					key={object.id}
					isSelected={object.id === selectedObjectId}
					object={object}
				/>
			))}
		</group>
	);
}

export default SceneObjects;
