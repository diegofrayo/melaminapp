import { Button, Icon } from "~/components/primitive";
import { editorCommands, getObjectDefinitions, type SceneObjectType } from "~/features/editor-3d";

import PanelSection from "./panel-section";

function ObjectLibrary(): React.ReactElement {
	return (
		<PanelSection title="Add">
			{getObjectDefinitions().map((definition) => (
				<LibraryItem
					key={definition.type}
					type={definition.type}
				/>
			))}
		</PanelSection>
	);
}

export default ObjectLibrary;

// --- COMPONENTS ---

type LibraryItemProps = {
	type: SceneObjectType;
};

function LibraryItem({ type }: LibraryItemProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon, label } = getObjectDefinitions().find((definition) => definition.type === type)!;

	// --- HANDLERS ---
	function handleClick(): void {
		editorCommands.addObject(type);
	}

	return (
		<Button
			className="justify-start"
			onClick={handleClick}
		>
			<Icon icon="PLUS" />
			{label}
			<Icon
				className="ml-auto opacity-60"
				icon={icon}
			/>
		</Button>
	);
}
