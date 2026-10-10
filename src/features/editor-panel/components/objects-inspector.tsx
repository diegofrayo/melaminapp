import { TextInput } from "~/components/primitive";
import {
	editorCommands,
	getObjectBox,
	getUnionBox,
	type Axis,
	type SceneGroup,
	type SceneObject,
	type Vector3,
} from "~/features/editor-3d";

import InspectorHeader from "./inspector-header";
import PanelSection from "./panel-section";
import PositionFields from "./position-fields";
import RotationFields from "./rotation-fields";
import SelectionActions from "./selection-actions";

type ObjectsInspectorProps = {
	objects: SceneObject[];

	// Optional props
	// NOTE: Present when the objects are a whole group (a piece of furniture)
	group?: SceneGroup;
};

// Inspector for a group, or any set of selected objects. They are moved and rotated as one piece.
function ObjectsInspector({ group, objects }: ObjectsInspectorProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const objectIds = objects.map(({ id }) => id);
	const box = getUnionBox(objects.map(getObjectBox));
	const objectsCountLabel = `${objects.length} boards`;

	// --- HANDLERS ---
	function handleNameChange(name: string): void {
		if (group) editorCommands.renameGroup(group.id, name);
	}

	function handleCornerChange(corner: Partial<Vector3>): void {
		editorCommands.moveObjectsCorner(objectIds, corner);
	}

	function handleRotate(axis: Axis, direction: 1 | -1): void {
		editorCommands.rotateObjects(objectIds, axis, direction);
	}

	return (
		<>
			<InspectorHeader
				icon={group ? "FURNITURE" : "BOX"}
				subtitle={objectsCountLabel}
				title={group ? group.name : "Multiple selection"}
			>
				{group !== undefined && (
					<TextInput
						label="Name"
						value={group.name}
						onValueChange={handleNameChange}
					/>
				)}
			</InspectorHeader>
			<PanelSection title="Position">
				<PositionFields
					corner={box.min}
					onCornerChange={handleCornerChange}
				/>
			</PanelSection>
			<PanelSection title="Rotation">
				<RotationFields onRotate={handleRotate} />
			</PanelSection>
			<PanelSection title="Actions">
				<SelectionActions
					areHidden={objects.every((object) => object.isHidden)}
					canGroup={group === undefined}
					canUngroup={group !== undefined}
					objectIds={objectIds}
				/>
			</PanelSection>
		</>
	);
}

export default ObjectsInspector;
