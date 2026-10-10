import {
	editorCommands,
	getObjectBox,
	getObjectDefinition,
	useSceneGroups,
	type Axis,
	type SceneObject,
	type Vector3,
} from "~/features/editor-3d";

import InspectorHeader from "./inspector-header";
import PanelSection from "./panel-section";
import PositionFields from "./position-fields";
import RotationFields from "./rotation-fields";
import SelectionActions from "./selection-actions";

type ObjectInspectorProps = {
	object: SceneObject;
};

function ObjectInspector({ object }: ObjectInspectorProps): React.ReactElement {
	// --- HOOKS ---
	const groups = useSceneGroups();

	// --- COMPUTED STATES ---
	const { icon, Inspector } = getObjectDefinition(object.type);
	const group = groups.find(({ id }) => id === object.groupId);

	// --- HANDLERS ---
	function handlePropsChange(props: Partial<SceneObject["props"]>): void {
		editorCommands.updateObjectProps(object.id, props);
	}

	function handleCornerChange(corner: Partial<Vector3>): void {
		editorCommands.moveObjectCorner(object.id, corner);
	}

	function handleRotate(axis: Axis, direction: 1 | -1): void {
		editorCommands.rotateObject(object.id, axis, direction);
	}

	return (
		<>
			<InspectorHeader
				icon={icon}
				title={object.name}
				{...(group === undefined ? {} : { subtitle: `in ${group.name}` })}
			></InspectorHeader>
			<PanelSection title="Properties">
				<Inspector
					object={object}
					onPropsChange={handlePropsChange}
				/>
			</PanelSection>
			<PanelSection title="Position">
				<PositionFields
					corner={getObjectBox(object).min}
					onCornerChange={handleCornerChange}
				/>
			</PanelSection>
			<PanelSection title="Rotation">
				<RotationFields
					rotation={object.rotation}
					onRotate={handleRotate}
				/>
			</PanelSection>
			<PanelSection title="Actions">
				<SelectionActions
					areHidden={object.isHidden}
					objectIds={[object.id]}
				/>
			</PanelSection>
		</>
	);
}

export default ObjectInspector;
