import { useIntlayer } from "next-intlayer";

import { Dropdown, Icon } from "~/components/primitive";

import { editorCommands, useSelection } from "../../api";
import { isGuideObject } from "../../objects/registry";
import { setInsertMenu } from "../../store/interaction-store";

// Actions on the current selection shown at the top of the right-click menu. They mirror the
// editor panel's selection actions: "Agrupar" for a multiple selection, "Desagrupar" for a whole
// group, and hide/show, duplicate and delete for any selection. Guides can't be grouped nor duplicated,
// so those actions are hidden when they'd only apply to guides.
function SelectionMenuItems(): React.ReactElement | null {
	// --- HOOKS ---
	const content = useIntlayer("insert-menu");
	const selection = useSelection();

	if (selection.kind === "none") return null;

	// --- COMPUTED STATES ---
	const objects = selection.kind === "object" ? [selection.object] : selection.objects;
	const objectIds = objects.map((object) => object.id);
	const areHidden = objects.every((object) => object.isHidden);
	const editableObjectsCount = objects.filter((object) => !isGuideObject(object)).length;
	const canGroup = selection.kind === "multiple" && editableObjectsCount > 1;
	const canUngroup = selection.kind === "group";
	const canDuplicate = editableObjectsCount > 0;

	// --- HANDLERS ---
	function handleGroupClick(): void {
		editorCommands.groupObjects(objectIds);
		setInsertMenu(null);
	}

	function handleUngroupClick(): void {
		editorCommands.ungroupObjects(objectIds);
		setInsertMenu(null);
	}

	function handleVisibilityClick(): void {
		editorCommands.setObjectsHidden(objectIds, !areHidden);
		setInsertMenu(null);
	}

	function handleDuplicateClick(): void {
		editorCommands.duplicateObjects(objectIds);
		setInsertMenu(null);
	}

	function handleDeleteClick(): void {
		editorCommands.removeObjects(objectIds);
		setInsertMenu(null);
	}

	return (
		<>
			{canGroup && (
				<Dropdown.Item onClick={handleGroupClick}>
					<Icon name="GROUP" />
					{content.selectionActions.group}
				</Dropdown.Item>
			)}
			{canUngroup && (
				<Dropdown.Item onClick={handleUngroupClick}>
					<Icon name="UNGROUP" />
					{content.selectionActions.ungroup}
				</Dropdown.Item>
			)}
			<Dropdown.Item onClick={handleVisibilityClick}>
				<Icon name={areHidden ? "EYE" : "EYE_OFF"} />
				{areHidden ? content.selectionActions.show : content.selectionActions.hide}
			</Dropdown.Item>
			{canDuplicate && (
				<Dropdown.Item onClick={handleDuplicateClick}>
					<Icon name="COPY" />
					{content.selectionActions.duplicate}
				</Dropdown.Item>
			)}
			<Dropdown.Item
				variant="DANGER"
				onClick={handleDeleteClick}
			>
				<Icon name="TRASH" />
				{content.selectionActions.delete}
			</Dropdown.Item>
			<Dropdown.Separator />
		</>
	);
}

export default SelectionMenuItems;
