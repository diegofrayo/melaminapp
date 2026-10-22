import { useIntlayer } from "next-intlayer";

import { Box } from "~/components/primitive";
import {
	editorCommands,
	getCreatableObjectDefinitions,
	getObjectDefinitions,
	usePlacement,
	type SceneObjectType,
} from "~/features/editor-3d";

import ToolbarButton from "./toolbar-button";

// One icon-only button per object type, its name is shown in a tooltip. A click starts the placement mode
// for that type: the next click on the 3D view inserts the object there (two clicks for a measuring tape)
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
	// --- HOOKS ---
	const placement = usePlacement();

	// --- COMPUTED STATES ---
	const { icon, label } = getObjectDefinitions().find((definition) => definition.type === type)!;
	const isPlacing = placement?.type === type;

	// --- HANDLERS ---
	// NOTE: Clicking the button of the placement in progress cancels it, and any other one switches type
	function handleClick(): void {
		if (isPlacing) editorCommands.cancelPlacement();
		else editorCommands.startPlacement(type);
	}

	return (
		<ToolbarButton
			icon={icon}
			isPressed={isPlacing}
			label={label}
			onClick={handleClick}
		/>
	);
}
