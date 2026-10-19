import cn from "@diegofrayo-pkg/cn";

type ToolbarSeparatorProps = {
	// Optional props
	className?: string;
};

function ToolbarSeparator({ className = "" }: ToolbarSeparatorProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		separator: cn("mx-1 h-5 w-px shrink-0 bg-neutral-200", className),
	};

	return (
		<span
			aria-hidden
			className={classes.separator}
		/>
	);
}

export default ToolbarSeparator;
