import cn from "@diegofrayo-pkg/cn";

import { Title } from "~/components/primitive";

type PanelSectionProps = {
	children: React.ReactNode;
	title: string;

	className?: string;
};

function PanelSection({ children, className, title }: PanelSectionProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		section: cn("flex flex-col gap-2 border-b border-neutral-200 p-4", className),
	};

	return (
		<section className={classes.section}>
			<Title
				as="h2"
				className="text-xs tracking-wide text-neutral-500 uppercase"
			>
				{title}
			</Title>
			{children}
		</section>
	);
}

export default PanelSection;
