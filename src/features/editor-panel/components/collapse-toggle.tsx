import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Button, Icon } from "~/components/primitive";

type CollapseToggleProps = {
	// Required props
	isExpanded: boolean;
	label: string;

	// Event handlers
	onToggle: () => void;
};

// Chevron to expand/collapse a category or a group of the objects list
function CollapseToggle({ isExpanded, label, onToggle }: CollapseToggleProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- COMPUTED STATES ---
	const actionLabel = `${isExpanded ? content.objectsList.collapse.value : content.objectsList.expand.value} ${label}`;

	// --- STYLES ---
	const classes = {
		icon: cn("transition-transform", !isExpanded && "-rotate-90"),
	};

	// --- HANDLERS ---
	function handleClick(): void {
		onToggle();
	}

	return (
		<Button
			aria-expanded={isExpanded}
			aria-label={actionLabel}
			className="shrink-0 px-1 text-neutral-500 hover:text-neutral-800"
			size="SM"
			title={actionLabel}
			variant="GHOST"
			onClick={handleClick}
		>
			<Icon
				className={classes.icon}
				name="CHEVRON_DOWN"
				size={14}
			/>
		</Button>
	);
}

export default CollapseToggle;
