import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import {
	editorCommands,
	getObjectBox,
	getObjectDefinition,
	getUnionBox,
	type Axis,
	type SceneGroup,
	type SceneObject,
	type SceneObjectType,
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
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const objectIds = objects.map(({ id }) => id);
	const box = getUnionBox(objects.map(getObjectBox));
	const objectsCountLabel = `${objects.length} ${content.inspector.boards.value}`;
	const editableObjectTypes = [...new Set(objects.map(({ type }) => type))].filter(
		(type) => getObjectDefinition(type).MultipleInspector !== undefined,
	);

	// --- HANDLERS ---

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
				title={group ? group.name : content.inspector.multipleSelection.value}
			></InspectorHeader>
			{editableObjectTypes.length > 0 && (
				<PanelSection title={content.inspector.properties.value}>
					<Box className="flex flex-col gap-3">
						{editableObjectTypes.map((type) => (
							<MultipleObjectsProperties
								key={type}
								objects={objects.filter((object) => object.type === type)}
								type={type}
							/>
						))}
					</Box>
				</PanelSection>
			)}
			<PanelSection title={content.inspector.position.value}>
				<PositionFields
					corner={box.min}
					onCornerChange={handleCornerChange}
				/>
			</PanelSection>
			<PanelSection title={content.inspector.rotation.value}>
				<RotationFields onRotate={handleRotate} />
			</PanelSection>
			<PanelSection title={content.inspector.actions.value}>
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

// --- COMPONENTS ---

type MultipleObjectsPropertiesProps = {
	objects: SceneObject[];
	type: SceneObjectType;
};

// Props of the objects of a single type, changed on all of them at once (e.g. the wood sheets finish)
function MultipleObjectsProperties({
	objects,
	type,
}: MultipleObjectsPropertiesProps): React.ReactElement | null {
	// --- COMPUTED STATES ---
	const { MultipleInspector } = getObjectDefinition(type);

	// --- HANDLERS ---
	function handlePropsChange(props: Partial<SceneObject["props"]>): void {
		editorCommands.updateObjectsProps(
			objects.map(({ id }) => id),
			props,
		);
	}

	if (MultipleInspector === undefined) return null;

	return (
		<MultipleInspector
			objects={objects}
			onPropsChange={handlePropsChange}
		/>
	);
}
