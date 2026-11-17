import { getActionMotionKind, getGroupActionMotion } from "../actions/scene-action-motion";
import type { SceneGroup, SceneObject } from "../objects/scene-object.types";
import ViewerActionTransform from "./viewer-action-transform";
import ViewerObject from "./viewer-object";

type ViewerActionGroupProps = {
	group: SceneGroup;
	// Every object of the group, hidden or not
	objects: SceneObject[];
	selectedObjectIds: string[];
};

// The visible objects of a group, moved together by the group's action. A group without an active action
// renders them as they are.
// NOTE: The objects keep their own actions, e.g. a door inside a drawer opens on its own and moves with
//       the drawer
function ViewerActionGroup({
	group,
	objects,
	selectedObjectIds,
}: ViewerActionGroupProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const motion = getGroupActionMotion({ group, objects });
	const viewerObjects = objects
		.filter((object) => !object.isHidden)
		.map((object) => (
			<ViewerObject
				key={object.id}
				isSelected={selectedObjectIds.includes(object.id)}
				object={object}
			/>
		));

	if (motion === null || group.action === null) return <>{viewerObjects}</>;

	return (
		<ViewerActionTransform
			kind={getActionMotionKind(group.action)}
			motion={motion}
		>
			{viewerObjects}
		</ViewerActionTransform>
	);
}

export default ViewerActionGroup;
