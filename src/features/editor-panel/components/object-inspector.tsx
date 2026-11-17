import { useIntlayer } from "next-intlayer";

import {
	editorCommands,
	getObjectBox,
	getObjectDefinition,
	isGuideObject,
	useSceneGroups,
	type Axis,
	type SceneAction,
	type SceneObject,
	type Vector3,
} from "~/features/editor-3d";

import GuideLinePositionFields from "./guide-line-position-fields";
import InspectorHeader from "./inspector-header";
import PanelSection from "./panel-section";
import PositionFields from "./position-fields";
import RotationFields from "./rotation-fields";
import SceneActionSection from "./scene-action-section";
import SelectionActions from "./selection-actions";

type ObjectInspectorProps = {
	object: SceneObject;
};

// NOTE: Guides are locked (see `isGuideObject`): besides their name and actions, only their position
//       along the axes allowed for their orientation can be changed
function ObjectInspector({ object }: ObjectInspectorProps): React.ReactElement {
	// --- HOOKS ---
	const groups = useSceneGroups();
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const { icon } = getObjectDefinition(object.type);
	const group = groups.find(({ id }) => id === object.groupId);
	const isGuide = isGuideObject(object);

	return (
		<>
			<InspectorHeader
				icon={icon}
				title={object.name}
				{...(group === undefined
					? {}
					: { subtitle: `${content.inspector.inGroup.value} ${group.name}` })}
			/>
			{object.type === "guide-line" && (
				<GuideLinePositionSection
					axis={object.props.axis}
					objectId={object.id}
					position={object.position}
				/>
			)}
			{!isGuide && <ObjectEditSections object={object} />}
			{object.type === "wood-sheet" && (
				<WoodSheetActionSection
					action={object.props.action}
					objectId={object.id}
				/>
			)}
			<PanelSection title={content.inspector.actions.value}>
				<SelectionActions
					areHidden={object.isHidden}
					canDuplicate={!isGuide}
					objectIds={[object.id]}
				/>
			</PanelSection>
		</>
	);
}

export default ObjectInspector;

// --- COMPONENTS ---

type ObjectEditSectionsProps = {
	object: SceneObject;
};

// Properties, position and rotation of the object
function ObjectEditSections({ object }: ObjectEditSectionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const { Inspector } = getObjectDefinition(object.type);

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
			<PanelSection title={content.inspector.properties.value}>
				<Inspector
					object={object}
					onPropsChange={handlePropsChange}
				/>
			</PanelSection>
			<PanelSection title={content.inspector.position.value}>
				<PositionFields
					corner={getObjectBox(object).min}
					onCornerChange={handleCornerChange}
				/>
			</PanelSection>
			<PanelSection title={content.inspector.rotation.value}>
				<RotationFields
					rotation={object.rotation}
					onRotate={handleRotate}
				/>
			</PanelSection>
		</>
	);
}

type GuideLinePositionSectionProps = {
	axis: React.ComponentProps<typeof GuideLinePositionFields>["axis"];
	objectId: string;
	position: Vector3;
};

function GuideLinePositionSection({
	axis,
	objectId,
	position,
}: GuideLinePositionSectionProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- HANDLERS ---
	function handlePositionChange(newPosition: Partial<Vector3>): void {
		editorCommands.moveGuideLine(objectId, newPosition);
	}

	return (
		<PanelSection title={content.inspector.position.value}>
			<GuideLinePositionFields
				axis={axis}
				position={position}
				onPositionChange={handlePositionChange}
			/>
		</PanelSection>
	);
}

// => WoodSheetActionSection <=

type WoodSheetActionSectionProps = {
	action: SceneAction | null;
	objectId: string;
};

// NOTE: A wood sheet can only be a door: drawers are a group action
function WoodSheetActionSection({ action, objectId }: WoodSheetActionSectionProps): React.ReactElement {
	// --- HANDLERS ---
	function handleActionChange(newAction: SceneAction | null): void {
		if (newAction?.type === "open-drawer") return;

		editorCommands.updateObjectProps(objectId, { action: newAction });
	}

	return (
		<SceneActionSection
			action={action}
			canOpenDrawer={false}
			onActionChange={handleActionChange}
		/>
	);
}
