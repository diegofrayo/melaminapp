import { useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, RenameInput } from "~/components/primitive";
import {
	editorCommands,
	type ListDropPosition,
	type SceneGroup,
	type SceneObject,
} from "~/features/editor-3d";

import { useSortableListItem } from "../hooks/use-sortable-list-item";
import { isToggleClick } from "../utils/is-toggle-click";
import { OBJECTS_LIST_IDS } from "../utils/objects-list-ids";
import CollapseToggle from "./collapse-toggle";
import CutlistExcludedMark from "./cutlist-excluded-mark";
import DragHandle from "./drag-handle";
import DropIndicator from "./drop-indicator";
import ListItemLabel from "./list-item-label";
import ObjectListItem from "./object-list-item";
import SceneActionMark from "./scene-action-mark";
import VisibilityToggle from "./visibility-toggle";

// A group (piece of furniture) row of the objects list (`scene-objects-list.tsx`) with its objects.
// Groups are reordered among all the groups (in any category or at the root); its objects only
// within the group.
type GroupListItemProps = {
	// Required props
	group: SceneGroup;
	isExpanded: boolean;
	isSelected: boolean;
	objects: SceneObject[];
	selectedObjectIds: string[];

	// Event handlers
	onToggle: (groupId: string) => void;
};

function GroupListItem({
	group,
	isExpanded,
	isSelected,
	objects,
	selectedObjectIds,
	onToggle,
}: GroupListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	const { dragHandleProps, dropPosition, dropTargetProps, isDragged } = useSortableListItem({
		id: group.id,
		isPartOfSelection: objects.some((object) => selectedObjectIds.includes(object.id)),
		listId: OBJECTS_LIST_IDS.groups,
		onMove: handleMove,
	});

	// --- STATES & REFS ---
	const [isRenaming, setIsRenaming] = useState(false);

	// --- COMPUTED STATES ---
	const isHidden = objects.every((object) => object.isHidden);

	// --- STYLES ---
	const classes = {
		item: cn("relative", isDragged && "opacity-40"),
		row: cn("group/row flex items-center", isHidden && "opacity-50", isRenaming && "py-px pl-1"),
		button: cn("min-w-0 flex-1 justify-start", isSelected && "bg-sky-100 text-sky-900 hover:bg-sky-100"),
	};

	// --- HANDLERS ---
	function handleClick(event: React.MouseEvent): void {
		const [firstObject] = objects;

		if (isToggleClick(event) && firstObject) {
			editorCommands.selectObject(firstObject.id, { mode: "toggle" });
		} else {
			editorCommands.selectGroup(group.id);
		}
	}

	function handleDoubleClick(): void {
		setIsRenaming(true);
	}

	function handleRename(name: string): void {
		editorCommands.renameGroup(group.id, name);
	}

	function handleRenameFinish(): void {
		setIsRenaming(false);
	}

	function handleToggle(): void {
		onToggle(group.id);
	}

	function handleMove(draggedId: string, position: ListDropPosition): void {
		editorCommands.moveGroupInList(draggedId, { position, targetId: group.id });
	}

	return (
		<li
			className={classes.item}
			{...dropTargetProps}
		>
			{dropPosition !== null && <DropIndicator position={dropPosition} />}
			<Box
				className={classes.row}
				data-list-item-id={group.id}
			>
				<DragHandle {...dragHandleProps} />
				<CollapseToggle
					isExpanded={isExpanded}
					label={group.name}
					onToggle={handleToggle}
				/>
				{isRenaming && (
					<RenameInput
						label={`${content.objectsList.rename.value} ${group.name}`}
						name={group.name}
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
							icon="FURNITURE"
							name={group.name}
						/>
					</Button>
				)}
				{group.isExcludedFromCutlist && <CutlistExcludedMark />}
				{group.action !== null && <SceneActionMark />}
				<VisibilityToggle
					isHidden={isHidden}
					label={group.name}
					objectIds={objects.map(({ id }) => id)}
				/>
			</Box>
			{isExpanded && (
				<ul className="ml-4 flex flex-col gap-0.5 border-l border-neutral-200 pl-1">
					{objects.map((object) => (
						<ObjectListItem
							key={object.id}
							isSelected={!isSelected && selectedObjectIds.includes(object.id)}
							listId={group.id}
							object={object}
						/>
					))}
				</ul>
			)}
		</li>
	);
}

export default GroupListItem;
