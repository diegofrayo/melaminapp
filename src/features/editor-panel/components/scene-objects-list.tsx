import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { Button, Icon, Paragraph } from "~/components/primitive";
import {
	editorCommands,
	getObjectCategoryId,
	useSceneCategories,
	useSceneGroups,
	useSceneObjects,
	useSelectedObjectIds,
	useSelection,
	type SceneGroup,
	type SceneObject,
	type Selection,
} from "~/features/editor-3d";

import { useListDropZone } from "../hooks/use-list-drop-zone";
import { useObjectsListExpansion } from "../hooks/use-objects-list-expansion";
import { getObjectsTree } from "../utils/get-objects-tree";
import type { DraggedListItem } from "../utils/list-drag-state";
import {
	CATEGORIZABLE_LIST_IDS,
	moveDraggedItemToCategory,
	OBJECTS_LIST_IDS,
} from "../utils/objects-list-ids";
import { scrollIntoViewWithin } from "../utils/scroll-into-view-within";
import CategoryListItem from "./category-list-item";
import CreateCategoryButton from "./create-category-button";
import GroupListItem from "./group-list-item";
import ObjectListItem from "./object-list-item";
import PanelSection from "./panel-section";

// Objects tree: categories (folders) with their groups and ungrouped objects, then the groups
// (pieces of furniture) and ungrouped objects without a category. Categories and groups can be
// collapsed. Items are reordered by dragging them next to an item of their own list (categories
// among categories, groups among groups, ungrouped objects among ungrouped objects, the objects of a
// group within the group), and groups and ungrouped objects can be dropped into a category or into
// the empty area of the list (the root). Reordering never changes how objects are grouped.
function SceneObjectsList(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");
	const categories = useSceneCategories();
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const selectedObjectIds = useSelectedObjectIds();
	const selection = useSelection();
	const expansion = useObjectsListExpansion();
	const rootDropZone = useListDropZone({
		acceptedListIds: CATEGORIZABLE_LIST_IDS,
		acceptsSelectionDrags: true,
		onDrop: handleRootDrop,
	});

	// --- STATES & REFS ---
	const listRef = useRef<HTMLUListElement>(null);
	const [revealedItemId, setRevealedItemId] = useState<string | undefined>(undefined);

	// --- COMPUTED STATES ---
	const tree = getObjectsTree({ categories, groups, objects });
	const selectedGroupId = selection.kind === "group" ? selection.group.id : null;
	const hiddenObjectsCount = objects.filter((object) => object.isHidden).length;
	const [firstSelectedObjectId] = selectedObjectIds;
	const selectedItemId = selectedGroupId === null ? firstSelectedObjectId : selectedGroupId;

	// NOTE: Objects can be selected from the 3D view, so the row of the selected item is revealed
	//       (its category and group expanded) when the selection changes. It's done while rendering
	//       (instead of in an effect) so the row is already in the DOM when the scroll effect runs.
	if (selectedItemId !== revealedItemId) {
		setRevealedItemId(selectedItemId);
		expansion.expand(getRevealTarget({ firstSelectedObjectId, groups, objects, selection }));
	}

	// --- STYLES ---
	const classes = {
		list: cn(
			"flex flex-1 flex-col gap-1.5 overflow-y-auto rounded-md py-0.5 pr-2 pl-0.5",
			rootDropZone.isActive && "bg-neutral-50 ring-1 ring-neutral-300",
		),
	};

	// --- HANDLERS ---
	function handleShowAllClick(): void {
		editorCommands.showAllObjects();
	}

	function handleRootDrop(draggedItem: DraggedListItem): void {
		moveDraggedItemToCategory({ categoryId: null, draggedItem });
	}

	// --- EFFECTS ---
	// NOTE: Toggling a category or a group by hand doesn't change the selection, so it never scrolls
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
		<PanelSection
			actions={<CreateCategoryButton />}
			className="min-h-0 flex-1"
			title={content.objectsList.title.value}
		>
			{objects.length === 0 && (
				<Paragraph className="text-sm text-neutral-500">{content.objectsList.emptyScene}</Paragraph>
			)}
			<ul
				ref={listRef}
				className={classes.list}
				{...rootDropZone.dropZoneProps}
			>
				{tree.categories.map((treeCategory) => (
					<CategoryListItem
						key={treeCategory.category.id}
						isExpanded={expansion.isCategoryExpanded(treeCategory.category.id)}
						isGroupExpanded={expansion.isGroupExpanded}
						selectedGroupId={selectedGroupId}
						selectedObjectIds={selectedObjectIds}
						treeCategory={treeCategory}
						onGroupToggle={expansion.toggleGroup}
						onToggle={expansion.toggleCategory}
					/>
				))}
				{tree.groups.map((treeGroup) => (
					<GroupListItem
						key={treeGroup.group.id}
						group={treeGroup.group}
						isExpanded={expansion.isGroupExpanded(treeGroup.group.id)}
						isSelected={treeGroup.group.id === selectedGroupId}
						objects={treeGroup.objects}
						selectedObjectIds={selectedObjectIds}
						onToggle={expansion.toggleGroup}
					/>
				))}
				{tree.objects.map((object) => (
					<ObjectListItem
						key={object.id}
						isSelected={selectedObjectIds.includes(object.id)}
						listId={OBJECTS_LIST_IDS.ungroupedObjects}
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

// --- UTILS ---

type GetRevealTargetParams = {
	firstSelectedObjectId: string | undefined;
	groups: SceneGroup[];
	objects: SceneObject[];
	selection: Selection;
};

type GetRevealTargetReturn = {
	categoryId: string | null;
	groupId: string | null;
};

// Category and group to expand so the row of the selected item is visible: a selected group is shown
// as its own row, so only its category is expanded; a selected object also needs its group expanded
function getRevealTarget({
	firstSelectedObjectId,
	groups,
	objects,
	selection,
}: GetRevealTargetParams): GetRevealTargetReturn {
	if (selection.kind === "group") return { categoryId: selection.group.categoryId, groupId: null };

	const object = objects.find(({ id }) => id === firstSelectedObjectId);

	if (object === undefined) return { categoryId: null, groupId: null };

	return { categoryId: getObjectCategoryId({ groups, object }), groupId: object.groupId };
}
