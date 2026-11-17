import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Button, RenameInput } from "~/components/primitive";
import {
	editorCommands,
	getObjectDefinition,
	isCutlistObject,
	useRenamingObjectId,
	useSelectedObjectIds,
	type ListDropPosition,
	type SceneObject,
} from "~/features/editor-3d";

import { useSortableListItem } from "../hooks/use-sortable-list-item";
import { isToggleClick } from "../utils/is-toggle-click";
import CutlistExcludedMark from "./cutlist-excluded-mark";
import DragHandle from "./drag-handle";
import DropIndicator from "./drop-indicator";
import ListItemLabel from "./list-item-label";
import SceneActionMark from "./scene-action-mark";
import VisibilityToggle from "./visibility-toggle";

// An object row of the objects list (`scene-objects-list.tsx`), draggable within its own list
type ObjectListItemProps = {
	isSelected: boolean;
	listId: string;
	object: SceneObject;
};

function ObjectListItem({ isSelected, listId, object }: ObjectListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const selectedObjectIds = useSelectedObjectIds();
	// NOTE: Not `isSelected`, which is `false` for the objects of a selected group
	const { dragHandleProps, dropPosition, dropTargetProps, isDragged } = useSortableListItem({
		id: object.id,
		isPartOfSelection: selectedObjectIds.includes(object.id),
		listId,
		onMove: handleMove,
	});

	const renamingObjectId = useRenamingObjectId();

	// --- COMPUTED STATES ---
	const { icon } = getObjectDefinition(object.type);
	const isRenaming = renamingObjectId === object.id;
	const isExcludedFromCutlist = isCutlistObject(object) && object.props.isExcludedFromCutlist;
	const hasSceneAction = object.type === "wood-sheet" && object.props.action !== null;

	// --- STYLES ---
	const classes = {
		row: cn(
			"group/row relative flex items-center",
			object.isHidden && "opacity-50",
			isDragged && "opacity-40",
			isRenaming && "pl-1",
		),
		button: cn("min-w-0 flex-1 justify-start", isSelected && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	// --- HANDLERS ---
	// NOTE: From the list, a click selects only this object, even if it belongs to a group
	function handleClick(event: React.MouseEvent): void {
		editorCommands.selectObject(object.id, { mode: isToggleClick(event) ? "toggle" : "single" });
	}

	function handleDoubleClick(): void {
		editorCommands.startObjectRename(object.id);
	}

	function handleRename(name: string): void {
		editorCommands.renameObject(object.id, name);
	}

	function handleRenameFinish(): void {
		editorCommands.finishObjectRename();
	}

	function handleMove(draggedId: string, position: ListDropPosition): void {
		editorCommands.moveObjectInList(draggedId, { position, targetId: object.id });
	}

	return (
		<li
			className={classes.row}
			data-list-item-id={object.id}
			{...dropTargetProps}
		>
			{dropPosition !== null && <DropIndicator position={dropPosition} />}
			<DragHandle {...dragHandleProps} />
			{isRenaming && (
				<RenameInput
					label={`${content.objectsList.rename.value} ${object.name}`}
					name={object.name}
					onFinish={handleRenameFinish}
					onRename={handleRename}
				/>
			)}
			{!isRenaming && (
				<Button
					aria-pressed={isSelected}
					className={classes.button}
					size="SM"
					title={content.objectsList.doubleClickToRename.value}
					variant="GHOST"
					onClick={handleClick}
					onDoubleClick={handleDoubleClick}
				>
					<ListItemLabel
						icon={icon}
						name={object.name}
					/>
				</Button>
			)}
			{isExcludedFromCutlist && <CutlistExcludedMark />}
			{hasSceneAction && <SceneActionMark />}
			<VisibilityToggle
				isHidden={object.isHidden}
				label={object.name}
				objectIds={[object.id]}
			/>
		</li>
	);
}

export default ObjectListItem;
