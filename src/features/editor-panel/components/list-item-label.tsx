import { Icon, InlineText } from "~/components/primitive";
import type { IconCatalog } from "~/components/primitive/icon";

type ListItemLabelProps = {
	// Required props
	icon: keyof typeof IconCatalog;
	name: string;
};

// Icon and name of an item of the objects list. Long names are truncated, the full name is shown on hover.
function ListItemLabel({ icon, name }: ListItemLabelProps): React.ReactElement {
	return (
		<>
			<Icon
				className="shrink-0"
				name={icon}
			/>
			<InlineText
				className="truncate"
				title={name}
			>
				{name}
			</InlineText>
		</>
	);
}

export default ListItemLabel;
