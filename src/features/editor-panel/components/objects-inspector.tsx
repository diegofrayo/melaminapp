import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import {
	editorCommands,
	getObjectBox,
	getObjectDefinition,
	getUnionBox,
	hasTelescopicRail,
	isCutlistObject,
	isGuideObject,
	type Axis,
	type SceneAction,
	type SceneGroup,
	type SceneObject,
	type SceneObjectType,
	type Vector3,
} from "~/features/editor-3d";

import GroupCutlistSection from "./group-cutlist-section";
import InspectorHeader from "./inspector-header";
import PanelSection from "./panel-section";
import PositionFields from "./position-fields";
import RotationFields from "./rotation-fields";
import SceneActionSection from "./scene-action-section";
import SelectionActions from "./selection-actions";

type ObjectsInspectorProps = {
	objects: SceneObject[];

	// Optional props
	// NOTE: Present when the objects are a whole group (a piece of furniture)
	group?: SceneGroup;
};

// Inspector for a group, or any set of selected objects. They are moved and rotated as one piece.
// NOTE: Guides are locked (see `isGuideObject`), so the props, position and rotation only apply to the
//       other objects, and are hidden when only guides are selected
function ObjectsInspector({ group, objects }: ObjectsInspectorProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const objectIds = objects.map(({ id }) => id);
	const editableObjects = objects.filter((object) => !isGuideObject(object));
	const objectsNoun = objects.length === 1 ? content.inspector.object : content.inspector.objects;
	const objectsCountLabel = `${objects.length} ${objectsNoun.value}`;
	const editableObjectTypes = [...new Set(editableObjects.map(({ type }) => type))].filter(
		(type) => getObjectDefinition(type).MultipleInspector !== undefined,
	);
	const hasEditableObjects = editableObjects.length > 0;
	// NOTE: Only wood sheets and grooved boards go in the cutlist, so groups without any don't show the section
	const hasCutlistSection = group !== undefined && objects.some(isCutlistObject);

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
								canEditSize={group === undefined}
								objects={editableObjects.filter((object) => object.type === type)}
								type={type}
							/>
						))}
					</Box>
				</PanelSection>
			)}
			{hasEditableObjects && <ObjectsTransformSections objects={editableObjects} />}
			{hasCutlistSection && <GroupCutlistSection group={group} />}
			{group !== undefined && (
				<GroupActionSection
					group={group}
					objects={objects}
				/>
			)}
			<PanelSection title={content.inspector.actions.value}>
				<SelectionActions
					areHidden={objects.every((object) => object.isHidden)}
					canDuplicate={hasEditableObjects}
					canGroup={group === undefined && editableObjects.length > 1}
					canUngroup={group !== undefined}
					objectIds={objectIds}
				/>
			</PanelSection>
		</>
	);
}

export default ObjectsInspector;

// --- COMPONENTS ---

type ObjectsTransformSectionsProps = {
	objects: SceneObject[];
};

// Position and rotation of the objects, as one piece
function ObjectsTransformSections({ objects }: ObjectsTransformSectionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const objectIds = objects.map(({ id }) => id);
	const box = getUnionBox(objects.map(getObjectBox));

	// --- HANDLERS ---
	function handleCornerChange(corner: Partial<Vector3>): void {
		editorCommands.moveObjectsCorner(objectIds, corner);
	}

	function handleRotate(axis: Axis, direction: 1 | -1): void {
		editorCommands.rotateObjects(objectIds, axis, direction);
	}

	return (
		<>
			<PanelSection title={content.inspector.position.value}>
				<PositionFields
					corner={box.min}
					onCornerChange={handleCornerChange}
				/>
			</PanelSection>
			<PanelSection title={content.inspector.rotation.value}>
				<RotationFields onRotate={handleRotate} />
			</PanelSection>
		</>
	);
}

type MultipleObjectsPropertiesProps = {
	canEditSize: boolean;
	objects: SceneObject[];
	type: SceneObjectType;
};

// Props of the objects of a single type, changed on all of them at once (e.g. the wood sheets finish)
// NOTE: Their size can be edited only on a multiple selection, not on a whole group
function MultipleObjectsProperties({
	canEditSize,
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
			canEditSize={canEditSize}
			objects={objects}
			onPropsChange={handlePropsChange}
		/>
	);
}

type GroupActionSectionProps = {
	group: SceneGroup;
	objects: SceneObject[];
};

// What the group's marker does in the viewer. "Abrir cajón" needs a telescopic rail in the group
function GroupActionSection({ group, objects }: GroupActionSectionProps): React.ReactElement {
	// --- HANDLERS ---
	function handleActionChange(action: SceneAction | null): void {
		editorCommands.setGroupAction(group.id, action);
	}

	return (
		<SceneActionSection
			action={group.action}
			canOpenDrawer={hasTelescopicRail(objects)}
			onActionChange={handleActionChange}
		/>
	);
}
