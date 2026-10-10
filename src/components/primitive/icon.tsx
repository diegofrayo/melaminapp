import {
	Box as BoxIcon,
	Copy,
	Download,
	FilePlus,
	Plus,
	RectangleVertical,
	Redo2,
	RotateCcw,
	RotateCw,
	Trash2,
	Undo2,
	Upload,
} from "lucide-react";

export const IconCatalog = {
	BOX: BoxIcon,
	COPY: Copy,
	DOWNLOAD: Download,
	FILE_PLUS: FilePlus,
	PLUS: Plus,
	REDO: Redo2,
	ROTATE_CCW: RotateCcw,
	ROTATE_CW: RotateCw,
	TRASH: Trash2,
	UNDO: Undo2,
	UPLOAD: Upload,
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
