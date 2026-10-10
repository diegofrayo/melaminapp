import { useIntlayer } from "next-intlayer";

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
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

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
					title={content.actions.groupTitle.value}
					onClick={handleGroupClick}
				>
					<Icon icon="GROUP" />
					{content.actions.group}
				</Button>
			)}
			{canUngroup && (
				<Button
					className="col-span-2"
					title={content.actions.ungroupTitle.value}
					variant="ghost"
					onClick={handleUngroupClick}
				>
					<Icon icon="UNGROUP" />
					{content.actions.ungroup}
				</Button>
			)}
			<Button
				className="col-span-2"
				title={`${areHidden ? content.actions.show.value : content.actions.hide.value} (H)`}
				variant="ghost"
				onClick={handleVisibilityClick}
			>
				<Icon icon={areHidden ? "EYE" : "EYE_OFF"} />
				{areHidden ? content.actions.show : content.actions.hide}
			</Button>
			<Button
				title={content.actions.duplicateTitle.value}
				variant="ghost"
				onClick={handleDuplicateClick}
			>
				<Icon icon="COPY" />
				{content.actions.duplicate}
			</Button>
			<Button
				className="text-red-600 hover:bg-red-50"
				title={content.actions.deleteTitle.value}
				variant="ghost"
				onClick={handleDeleteClick}
			>
				<Icon icon="TRASH" />
				{content.actions.delete}
			</Button>
		</Box>
	);
}

export default SelectionActions;
