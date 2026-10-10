import { Box, Button, Icon } from "~/components/primitive";
import { editorCommands } from "~/features/editor-3d";

type SelectionActionsProps = {
	areHidden: boolean;
	objectIds: string[];

	// Optional props
	canGroup?: boolean;
	canUngroup?: boolean;
};

function SelectionActions({
	areHidden,
	objectIds,
	canGroup = false,
	canUngroup = false,
}: SelectionActionsProps): React.ReactElement {
	// --- HANDLERS ---
	function handleGroupClick(): void {
		editorCommands.groupObjects(objectIds);
	}

	function handleUngroupClick(): void {
		editorCommands.ungroupObjects(objectIds);
	}

	function handleVisibilityClick(): void {
		editorCommands.setObjectsHidden(objectIds, !areHidden);
	}

	function handleDuplicateClick(): void {
		editorCommands.duplicateObjects(objectIds);
	}

	function handleDeleteClick(): void {
		editorCommands.removeObjects(objectIds);
	}

	return (
		<Box className="grid grid-cols-2 gap-2">
			{canGroup && (
				<Button
					className="col-span-2"
					title="Group as a piece of furniture (Ctrl/⌘ + G)"
					onClick={handleGroupClick}
				>
					<Icon icon="GROUP" />
					Group
				</Button>
			)}
			{canUngroup && (
				<Button
					className="col-span-2"
					title="Ungroup (Ctrl/⌘ + Shift + G)"
					variant="ghost"
					onClick={handleUngroupClick}
				>
					<Icon icon="UNGROUP" />
					Ungroup
				</Button>
			)}
			<Button
				className="col-span-2"
				title={areHidden ? "Show (H)" : "Hide (H)"}
				variant="ghost"
				onClick={handleVisibilityClick}
			>
				<Icon icon={areHidden ? "EYE" : "EYE_OFF"} />
				{areHidden ? "Show" : "Hide"}
			</Button>
			<Button
				title="Duplicate (Ctrl/⌘ + D)"
				variant="ghost"
				onClick={handleDuplicateClick}
			>
				<Icon icon="COPY" />
				Duplicate
			</Button>
			<Button
				className="text-red-600 hover:bg-red-50"
				title="Delete (Delete / Backspace)"
				variant="ghost"
				onClick={handleDeleteClick}
			>
				<Icon icon="TRASH" />
				Delete
			</Button>
		</Box>
	);
}

export default SelectionActions;
