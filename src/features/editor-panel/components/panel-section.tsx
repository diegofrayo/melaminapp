import cn from "@diegofrayo-pkg/cn";

import { Box, Title } from "~/components/primitive";

type PanelSectionProps = {
	children: React.ReactNode;
	title: string;

	// Optional: controls shown at the right of the title (e.g. a "new" button)
	actions?: React.ReactNode;
	className?: string;
};

function PanelSection({ actions, children, className, title }: PanelSectionProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		section: cn("flex flex-col gap-2 border-b border-neutral-200 p-4", className),
	};

	return (
		<section className={classes.section}>
			<Box className="flex min-h-6 items-center justify-between gap-2">
				<Title
					as="h2"
					className="text-xs tracking-wide text-neutral-500 uppercase"
				>
					{title}
				</Title>
				{actions}
			</Box>
			{children}
		</section>
	);
}

export default PanelSection;
