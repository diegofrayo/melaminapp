import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Icon, Paragraph, RenameInput } from "~/components/primitive";
import {
	editorCommands,
	getObjectDefinition,
	useRenamingObjectId,
	useSceneGroups,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
	type ListDropPosition,
	type SceneGroup,
	type SceneObject,
} from "~/features/editor-3d";

import { useSortableListItem } from "../hooks/use-sortable-list-item";
import { scrollIntoViewWithin } from "../utils/scroll-into-view-within";
import DragHandle from "./drag-handle";
import DropIndicator from "./drop-indicator";
import ListItemLabel from "./list-item-label";
import PanelSection from "./panel-section";
import VisibilityToggle from "./visibility-toggle";

// Objects tree: groups (pieces of furniture) with their objects, followed by the ungrouped objects.
// Items can be reordered by dragging them, but only within their own list (groups among groups,
// objects among the objects of the same group), so reordering never changes how objects are grouped.
function SceneObjectsList(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const selectedObjectIds = useSelectedObjectIds();
	const selection = useSelection();

	// --- STATES & REFS ---
	const listRef = useRef<HTMLUListElement>(null);

	// --- COMPUTED STATES ---
	const ungroupedObjects = objects.filter((object) => object.groupId === null);
	const selectedGroupId = selection.kind === "group" ? selection.group.id : null;
	const hiddenObjectsCount = objects.filter((object) => object.isHidden).length;
	const [firstSelectedObjectId] = selectedObjectIds;
	const selectedItemId = selectedGroupId === null ? firstSelectedObjectId : selectedGroupId;

	// --- HANDLERS ---
	function handleShowAllClick(): void {
		editorCommands.showAllObjects();
	}

	// --- EFFECTS ---
	// NOTE: Objects can be selected from the 3D view, so the list follows the selection
	useEffect(
		function scrollToSelectedItem() {
			const container = listRef.current;
			if (!container || selectedItemId === undefined) return;

			const element = container.querySelector<HTMLElement>(`[data-list-item-id="${selectedItemId}"]`);
			if (element) scrollIntoViewWithin({ container, element });
		},
		[selectedItemId],
	);

	return (
		<PanelSection title={content.objectsList.title.value}>
			{objects.length === 0 && (
				<Paragraph className="text-sm text-neutral-500">{content.objectsList.emptyScene}</Paragraph>
			)}
			<ul
				ref={listRef}
				className="flex max-h-64 flex-col gap-0.5 overflow-y-auto"
			>
				{groups.map((group) => (
					<GroupListItem
						key={group.id}
						group={group}
						isSelected={group.id === selectedGroupId}
						objects={objects.filter((object) => object.groupId === group.id)}
						selectedObjectIds={selectedObjectIds}
					/>
				))}
				{ungroupedObjects.map((object) => (
					<ObjectListItem
						key={object.id}
						isSelected={selectedObjectIds.includes(object.id)}
						listId={UNGROUPED_OBJECTS_LIST_ID}
						object={object}
					/>
				))}
			</ul>
			{hiddenObjectsCount > 0 && (
				<Button
					className="self-start"
					size="SM"
					title={content.objectsList.showAllTitle.value}
					variant="GHOST"
					onClick={handleShowAllClick}
				>
					<Icon name="EYE" />
					{content.objectsList.showAll} ({hiddenObjectsCount} {content.objectsList.hiddenCount})
				</Button>
			)}
		</PanelSection>
	);
}

export default SceneObjectsList;

// --- COMPONENTS ---

type GroupListItemProps = {
	group: SceneGroup;
	isSelected: boolean;
	objects: SceneObject[];
	selectedObjectIds: string[];
};

function GroupListItem({
	group,
	isSelected,
	objects,
	selectedObjectIds,
}: GroupListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	const { dragHandleProps, dropPosition, dropTargetProps, isDragged } = useSortableListItem({
		id: group.id,
		listId: GROUPS_LIST_ID,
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
				<VisibilityToggle
					isHidden={isHidden}
					label={group.name}
					objectIds={objects.map(({ id }) => id)}
				/>
			</Box>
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
		</li>
	);
}

type ObjectListItemProps = {
	isSelected: boolean;
	listId: string;
	object: SceneObject;
};

function ObjectListItem({ isSelected, listId, object }: ObjectListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const { dragHandleProps, dropPosition, dropTargetProps, isDragged } = useSortableListItem({
		id: object.id,
		listId,
		onMove: handleMove,
	});

	const renamingObjectId = useRenamingObjectId();

	// --- COMPUTED STATES ---
	const { icon } = getObjectDefinition(object.type);
	const isRenaming = renamingObjectId === object.id;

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
			<VisibilityToggle
				isHidden={object.isHidden}
				label={object.name}
				objectIds={[object.id]}
			/>
		</li>
	);
}

// --- CONSTANTS ---

const GROUPS_LIST_ID = "groups";
const UNGROUPED_OBJECTS_LIST_ID = "ungrouped-objects";

// --- UTILS ---

function isToggleClick(event: React.MouseEvent): boolean {
	return event.metaKey || event.ctrlKey;
}
