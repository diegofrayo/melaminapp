import { Box as BoxIcon, Plus, RectangleVertical } from "lucide-react";

export const IconCatalog = {
	BOX: BoxIcon,
	PLUS: Plus,
	WOOD_SHEET: RectangleVertical,
} as const;

type IconProps = {
	// Required props
	icon: keyof typeof IconCatalog;

	// Optional props
	className?: string;
	size?: number;
};

function Icon({ icon, className, size = 16 }: IconProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const IconComponent = IconCatalog[icon];

	return (
		<IconComponent
			aria-hidden
			className={className}
			size={size}
		/>
	);
}

export default Icon;
