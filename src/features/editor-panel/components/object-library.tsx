import { useIntlayer } from "next-intlayer";

import { Button, Icon } from "~/components/primitive";
import { editorCommands, getObjectDefinitions, type SceneObjectType } from "~/features/editor-3d";

import PanelSection from "./panel-section";

function ObjectLibrary(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<PanelSection title={content.library.title.value}>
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
			variant="PRIMARY"
			onClick={handleClick}
		>
			<Icon name="PLUS" />
			{label}
			<Icon
				className="ml-auto opacity-60"
				name={icon}
			/>
		</Button>
	);
}
