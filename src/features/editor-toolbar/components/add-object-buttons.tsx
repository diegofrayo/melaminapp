import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import {
	editorCommands,
	getCreatableObjectDefinitions,
	getObjectDefinitions,
	type SceneObjectType,
} from "~/features/editor-3d";

import ToolbarButton from "./toolbar-button";

// One icon-only button per object type, its name is shown in a tooltip
function AddObjectButtons(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-toolbar");

	return (
		<Box
			aria-label={content.addObjects.value}
			className="flex shrink-0 items-center gap-0.5"
			role="group"
		>
			{getCreatableObjectDefinitions().map((definition) => (
				<AddObjectButton
					key={definition.type}
					type={definition.type}
				/>
			))}
		</Box>
	);
}

export default AddObjectButtons;

// --- COMPONENTS ---

type AddObjectButtonProps = {
	type: SceneObjectType;
};

function AddObjectButton({ type }: AddObjectButtonProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon, label } = getObjectDefinitions().find((definition) => definition.type === type)!;

	// --- HANDLERS ---
	function handleClick(): void {
		editorCommands.addObject(type);
	}

	return (
		<ToolbarButton
			icon={icon}
			label={label}
			onClick={handleClick}
		/>
	);
}
