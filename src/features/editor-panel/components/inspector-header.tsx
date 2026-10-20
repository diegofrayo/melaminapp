import { Box, Icon, InlineText } from "~/components/primitive";
import type { IconName } from "~/components/primitive/icon";

type InspectorHeaderProps = {
	icon: IconName;
	title: string;

	// Optional props
	children?: React.ReactNode;
	subtitle?: string;
};

function InspectorHeader({ children, icon, subtitle, title }: InspectorHeaderProps): React.ReactElement {
	return (
		<header className="flex flex-col gap-2 border-b border-neutral-200 bg-neutral-50 px-4 py-4">
			<Box className="flex items-center gap-2">
				<Icon name={icon} />
				<InlineText className="text-sm font-semibold">{title}</InlineText>
				{subtitle !== undefined && (
					<InlineText className="ml-auto text-xs text-neutral-500">{subtitle}</InlineText>
				)}
			</Box>
			{children}
		</header>
	);
}

export default InspectorHeader;
