import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Box, Button, Paragraph } from "~/components/primitive";
import { editorCommands, type ListDropPosition } from "~/features/editor-3d";

import { useSortableListItem } from "../hooks/use-sortable-list-item";
import type { ObjectsTreeCategory } from "../utils/get-objects-tree";
import type { DraggedListItem } from "../utils/list-drag-state";
import {
	CATEGORIZABLE_LIST_IDS,
	moveDraggedItemToCategory,
	OBJECTS_LIST_IDS,
} from "../utils/objects-list-ids";
import CategoryRenameInput from "./category-rename-input";
import CollapseToggle from "./collapse-toggle";
import DeleteCategoryButton from "./delete-category-button";
import DragHandle from "./drag-handle";
import DropIndicator from "./drop-indicator";
import GroupListItem from "./group-list-item";
import ListItemLabel from "./list-item-label";
import ObjectListItem from "./object-list-item";

// NOTE: A single click on the name waits about the double click interval before toggling, so a double
//       click (rename) cancels it instead of opening and closing the category
const NAME_CLICK_TOGGLE_DELAY_MS = 250;

// A category (folder) row of the objects list (`scene-objects-list.tsx`) with its groups and
// ungrouped objects. Categories are reordered among themselves, and groups and ungrouped objects
// dropped on the row (also when it's collapsed) move into the category, at its end.
type CategoryListItemProps = {
	// Required props
	isExpanded: boolean;
	isGroupExpanded: (groupId: string) => boolean;
	selectedGroupId: string | null;
	selectedObjectIds: string[];
	treeCategory: ObjectsTreeCategory;

	// Event handlers
	onGroupToggle: (groupId: string) => void;
	onToggle: (categoryId: string) => void;
};

function CategoryListItem({
	isExpanded,
	isGroupExpanded,
	selectedGroupId,
	selectedObjectIds,
	treeCategory,
	onGroupToggle,
	onToggle,
}: CategoryListItemProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const { dragHandleProps, dropPosition, dropTargetProps, isDragged, isDropIntoTarget } =
		useSortableListItem({
			id: treeCategory.category.id,
			listId: OBJECTS_LIST_IDS.categories,
			onMove: handleMove,
			dropInto: { acceptedListIds: CATEGORIZABLE_LIST_IDS, onDrop: handleDropInto },
		});

	// --- STATES & REFS ---
	const [isRenaming, setIsRenaming] = useState(false);
	const toggleTimeoutRef = useRef<number | null>(null);

	// --- COMPUTED STATES ---
	const { category, groups, objects } = treeCategory;
	const isEmpty = groups.length === 0 && objects.length === 0;
	const isEmptyHintVisible = isExpanded && isEmpty;
	const areChildrenVisible = isExpanded && !isEmpty;

	// --- STYLES ---
	const classes = {
		item: cn("relative", isDragged && "opacity-40"),
		row: cn(
			"group/row flex items-center rounded-md",
			isRenaming && "py-px pl-1",
			isDropIntoTarget && "bg-sky-50 ring-1 ring-sky-400",
		),
		children: cn("ml-4 flex flex-col gap-0.5 border-l border-neutral-200 pl-1"),
	};

	// --- HANDLERS ---
	function handleToggle(): void {
		onToggle(category.id);
	}

	function handleNameClick(): void {
		cancelPendingToggle();
		toggleTimeoutRef.current = window.setTimeout(() => {
			toggleTimeoutRef.current = null;
			onToggle(category.id);
		}, NAME_CLICK_TOGGLE_DELAY_MS);
	}

	function handleDoubleClick(): void {
		cancelPendingToggle();
		setIsRenaming(true);
	}

	function handleRename(name: string): void {
		editorCommands.renameCategory(category.id, name);
	}

	function handleRenameFinish(): void {
		setIsRenaming(false);
	}

	function handleMove(draggedId: string, position: ListDropPosition): void {
		editorCommands.moveCategoryInList(draggedId, { position, targetId: category.id });
	}

	function handleDropInto(draggedItem: DraggedListItem): void {
		moveDraggedItemToCategory({ categoryId: category.id, draggedItem });
	}

	// --- UTILS ---
	function cancelPendingToggle(): void {
		if (toggleTimeoutRef.current === null) return;

		window.clearTimeout(toggleTimeoutRef.current);
		toggleTimeoutRef.current = null;
	}

	// --- EFFECTS ---
	useEffect(function cancelPendingToggleOnUnmount() {
		return (): void => {
			if (toggleTimeoutRef.current !== null) window.clearTimeout(toggleTimeoutRef.current);
		};
	}, []);

	return (
		<li
			className={classes.item}
			{...dropTargetProps}
		>
			{dropPosition !== null && <DropIndicator position={dropPosition} />}
			<Box
				className={classes.row}
				data-list-item-id={category.id}
			>
				<DragHandle {...dragHandleProps} />
				<CollapseToggle
					isExpanded={isExpanded}
					label={category.name}
					onToggle={handleToggle}
				/>
				{isRenaming && (
					<CategoryRenameInput
						categoryId={category.id}
						label={`${content.objectsList.rename.value} ${category.name}`}
						name={category.name}
						onFinish={handleRenameFinish}
						onRename={handleRename}
					/>
				)}
				{!isRenaming && (
					<Button
						aria-expanded={isExpanded}
						className="min-w-0 flex-1 justify-start font-semibold"
						size="SM"
						title={content.categories.clickToToggle.value}
						variant="GHOST"
						onClick={handleNameClick}
						onDoubleClick={handleDoubleClick}
					>
						<ListItemLabel
							icon="FOLDER"
							name={category.name}
						/>
					</Button>
				)}
				<DeleteCategoryButton category={category} />
			</Box>
			{isEmptyHintVisible && (
				<Paragraph className="ml-4 border-l border-neutral-200 py-1 pl-3 text-xs text-neutral-500">
					{content.categories.emptyCategory}
				</Paragraph>
			)}
			{areChildrenVisible && (
				<ul className={classes.children}>
					{groups.map((treeGroup) => (
						<GroupListItem
							key={treeGroup.group.id}
							group={treeGroup.group}
							isExpanded={isGroupExpanded(treeGroup.group.id)}
							isSelected={treeGroup.group.id === selectedGroupId}
							objects={treeGroup.objects}
							selectedObjectIds={selectedObjectIds}
							onToggle={onGroupToggle}
						/>
					))}
					{objects.map((object) => (
						<ObjectListItem
							key={object.id}
							isSelected={selectedObjectIds.includes(object.id)}
							listId={OBJECTS_LIST_IDS.ungroupedObjects}
							object={object}
						/>
					))}
				</ul>
			)}
		</li>
	);
}

export default CategoryListItem;
