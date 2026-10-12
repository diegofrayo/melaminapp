import {
	Archive,
	Armchair,
	ArrowLeft,
	Box as BoxIcon,
	ChevronDown,
	Copy,
	Download,
	EllipsisVertical,
	Eye,
	EyeOff,
	FilePlus,
	FolderOpen,
	GripVertical,
	Group,
	Keyboard,
	LogIn,
	LogOut,
	Pencil,
	Plus,
	RectangleVertical,
	Redo2,
	RotateCcw,
	RotateCw,
	Ruler,
	Save,
	SquareDashedMousePointer,
	Trash2,
	Type,
	Undo2,
	Ungroup,
	Upload,
	ZoomIn,
	ZoomOut,
} from "lucide-react";

export const IconCatalog = {
	ARCHIVE: Archive,
	ARROW_LEFT: ArrowLeft,
	BOX: BoxIcon,
	CHEVRON_DOWN: ChevronDown,
	COPY: Copy,
	DOWNLOAD: Download,
	EYE: Eye,
	EYE_OFF: EyeOff,
	FILE_PLUS: FilePlus,
	FOLDER: FolderOpen,
	FURNITURE: Armchair,
	DRAG_HANDLE: GripVertical,
	GROUP: Group,
	KEYBOARD: Keyboard,
	LOG_IN: LogIn,
	LOG_OUT: LogOut,
	MEASURING_TAPE: Ruler,
	MORE: EllipsisVertical,
	PENCIL: Pencil,
	PLUS: Plus,
	REDO: Redo2,
	ROTATE_CCW: RotateCcw,
	ROTATE_CW: RotateCw,
	SAVE: Save,
	BOX_SELECTION: SquareDashedMousePointer,
	TEXT: Type,
	TRASH: Trash2,
	UNDO: Undo2,
	UNGROUP: Ungroup,
	UPLOAD: Upload,
	WOOD_SHEET: RectangleVertical,
	ZOOM_IN: ZoomIn,
	ZOOM_OUT: ZoomOut,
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
