import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Icon } from "~/components/primitive";
import { editorCommands } from "~/features/editor-3d";

type SelectionActionsProps = {
	areHidden: boolean;
	objectIds: string[];

	// Optional props
	// NOTE: `false` for a selection of only guides, which can't be duplicated
	canDuplicate?: boolean;
	canGroup?: boolean;
	canUngroup?: boolean;
};

function SelectionActions({
	areHidden,
	objectIds,
	canDuplicate = true,
	canGroup = false,
	canUngroup = false,
}: SelectionActionsProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	// --- STYLES ---
	const classes = {
		deleteButton: cn("text-red-600 hover:bg-red-50", !canDuplicate && "col-span-2"),
	};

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
					variant="PRIMARY"
					onClick={handleGroupClick}
				>
					<Icon name="GROUP" />
					{content.actions.group}
				</Button>
			)}
			{canUngroup && (
				<Button
					className="col-span-2"
					title={content.actions.ungroupTitle.value}
					variant="GHOST"
					onClick={handleUngroupClick}
				>
					<Icon name="UNGROUP" />
					{content.actions.ungroup}
				</Button>
			)}
			<Button
				className="col-span-2"
				title={`${areHidden ? content.actions.show.value : content.actions.hide.value} (H)`}
				variant="GHOST"
				onClick={handleVisibilityClick}
			>
				<Icon name={areHidden ? "EYE" : "EYE_OFF"} />
				{areHidden ? content.actions.show : content.actions.hide}
			</Button>
			{canDuplicate && (
				<Button
					title={content.actions.duplicateTitle.value}
					variant="GHOST"
					onClick={handleDuplicateClick}
				>
					<Icon name="COPY" />
					{content.actions.duplicate}
				</Button>
			)}
			<Button
				className={classes.deleteButton}
				title={content.actions.deleteTitle.value}
				variant="GHOST"
				onClick={handleDeleteClick}
			>
				<Icon name="TRASH" />
				{content.actions.delete}
			</Button>
		</Box>
	);
}

export default SelectionActions;
