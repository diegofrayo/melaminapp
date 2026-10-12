import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Button, Icon } from "~/components/primitive";
import { editorCommands } from "~/features/editor-3d";

type VisibilityToggleProps = {
	isHidden: boolean;
	label: string;
	objectIds: string[];
};

// Eye button shown on each row of the objects list
function VisibilityToggle({ isHidden, label, objectIds }: VisibilityToggleProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const actionLabel = `${isHidden ? content.objectsList.show.value : content.objectsList.hide.value} ${label}`;

	// --- STYLES ---
	const classes = {
		button: cn("shrink-0 px-2 text-neutral-400 hover:text-neutral-700", isHidden && "text-neutral-700"),
	};

	// --- HANDLERS ---
	function handleClick(): void {
		editorCommands.setObjectsHidden(objectIds, !isHidden);
	}

	return (
		<Button
			aria-label={actionLabel}
			aria-pressed={isHidden}
			className={classes.button}
			size="SM"
			title={actionLabel}
			variant="GHOST"
			onClick={handleClick}
		>
			<Icon name={isHidden ? "EYE_OFF" : "EYE"} />
		</Button>
	);
}

export default VisibilityToggle;
