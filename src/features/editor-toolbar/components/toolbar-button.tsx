import cn from "@diegofrayo-pkg/cn";

import { Button, Icon, Tooltip } from "~/components/primitive";
import type { IconName } from "~/components/primitive/icon";

type ToolbarButtonProps = {
	icon: IconName;
	label: string;

	// Optional props
	isDisabled?: boolean;

	// Toggle buttons only: whether the option is on
	isPressed?: boolean;

	// Event handlers
	onClick: () => void;
};

// Icon-only button of the toolbar, its label is its accessible name and its tooltip
function ToolbarButton({
	icon,
	isDisabled = false,
	isPressed,
	label,
	onClick,
}: ToolbarButtonProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		button: cn("shrink-0", isPressed === true && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	return (
		<Tooltip content={label}>
			<Button
				{...(isPressed === undefined ? {} : { "aria-pressed": isPressed })}
				aria-label={label}
				className={classes.button}
				disabled={isDisabled}
				size="SM"
				variant="GHOST"
				onClick={onClick}
			>
				<Icon name={icon} />
			</Button>
		</Tooltip>
	);
}

export default ToolbarButton;
