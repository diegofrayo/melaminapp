import { Icon, InlineText } from "~/components/primitive";
import {
	editorCommands,
	getObjectDefinition,
	useSelectedObject,
	type SceneObject,
} from "~/features/editor-3d";

import ObjectActions from "./object-actions";
import PanelSection from "./panel-section";
import PositionFields from "./position-fields";
import RotationFields from "./rotation-fields";

function ObjectInspector(): React.ReactElement | null {
	// --- HOOKS ---
	const selectedObject = useSelectedObject();

	if (selectedObject === null) return null;

	return <SelectedObjectInspector object={selectedObject} />;
}

export default ObjectInspector;

// --- COMPONENTS ---

type SelectedObjectInspectorProps = {
	object: SceneObject;
};

function SelectedObjectInspector({ object }: SelectedObjectInspectorProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon, Inspector } = getObjectDefinition(object.type);

	// --- HANDLERS ---
	function handlePropsChange(props: Partial<SceneObject["props"]>): void {
		editorCommands.updateObjectProps(object.id, props);
	}

	return (
		<>
			<header className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3">
				<Icon icon={icon} />
				<InlineText className="text-sm font-semibold">{object.name}</InlineText>
			</header>
			<PanelSection title="Properties">
				<Inspector
					object={object}
					onPropsChange={handlePropsChange}
				/>
			</PanelSection>
			<PanelSection title="Position">
				<PositionFields object={object} />
			</PanelSection>
			<PanelSection title="Rotation">
				<RotationFields object={object} />
			</PanelSection>
			<PanelSection title="Actions">
				<ObjectActions objectId={object.id} />
			</PanelSection>
		</>
	);
}
