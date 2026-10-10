import { Title } from "~/components/primitive";

type PanelSectionProps = {
	children: React.ReactNode;
	title: string;
};

function PanelSection({ children, title }: PanelSectionProps): React.ReactElement {
	return (
		<section className="flex flex-col gap-2 border-b border-neutral-200 p-4">
			<Title
				as="h2"
				className="text-xs font-semibold tracking-wide text-neutral-500 uppercase"
			>
				{title}
			</Title>
			{children}
		</section>
	);
}

export default PanelSection;
