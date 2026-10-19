# mlm-22: Categories (folders) in the objects list, and collapsible groups

- **ID**: mlm-22
- **Type**: feature
- **Status**: in-progress
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-22-objects-list-categories
- **Plan**: `docs/plans/mlm-22-objects-list-categories.md`
- **Shipped**: https://github.com/diegofrayo/melamina-3d/pull/6
- **Started**: 2026-10-19 17:35
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

> I want to organize the objects in the editor panel in categories.
> each category can contain multiple singles objects or grouped objects. The purpose is being able to find objects in the editor panel quickly, when the project grows, is annoying to scroll and scroll and try to find an object.
>
> Requirements
> - the list objects will show the data as a folder tree, each category is a folder and it will contain a list of objects.
> - subfolders or subcategories are not supported
> - when a object is selected from the 3d scene, in the editor panel, the category associated to the object should be opened and then the container is scrolled towards the selected object
> - by default, a object does not have a category
> - let's create a button to create a category, this button opens a modal with a input to enter the name
> - i can add an object to a category by drag and drop the object into the category in the editor panel
> - i can edit a category name by double clicking in this name, as works currently for the objects
> - as you are going to work on this task, i want that a group of object could be collapsed/uncollapsed in the editor panel, in favor to improve the navigation
>
> Implement this feature in a single task, in a single branch

User's answers to the clarifying questions (decisions):

1. Categories are part of the scene data: persisted in the local draft, the cloud save and the JSON export/import (scene file parsing/validation updated; old files without categories keep loading). Category mutations (create, rename, delete, move items in/out, reorder) are undoable (`recordChange`).
2. A category contains whole groups or ungrouped objects. An object that belongs to a group can't be assigned to a category on its own: it always follows its group's category.
3. An item is removed from a category by dragging it out into the root of the list.
4. Categories can be deleted. Deleting asks for confirmation in a modal that says the category's contents move to the root; the contents are not deleted, they become uncategorized.
5. Order: categories first, then uncategorized groups, then uncategorized objects. Categories can be reordered by dragging; items can be reordered within a category, following the existing drag-to-reorder rules of `scene-objects-list.tsx` (groups among groups, objects among objects).
6. Category names are unique; the create modal and the rename show an error for a duplicate name, and empty names are rejected.
7. Collapsed/expanded state is UI-only, not persisted. Categories start collapsed. Selecting an object/group from the 3D view expands its category (and its group, if collapsed) and scrolls the list to it. Assumption (user didn't specify): groups start expanded, as today.
8. Copy/paste and duplicate keep the source's category.
9. Pasting into another project: "when you paste an object from a project to another, put in the root". Objects and groups pasted from a different project always go to the root (`categoryId: null`), even if the target project has a category with the same id or name. Pasting within the same project keeps the source's category (decision 8).

## Problem

The objects list is a flat two-level tree: groups with their objects, then the ungrouped objects (`src/features/editor-panel/components/scene-objects-list.tsx:28-30`, `:79-95`). In a big project the user has to scroll through every row to find something, and groups can't be collapsed (`GroupListItem` always renders its objects, `:220-229`).

There's no notion of a category in the scene: `SceneDocument` is `{ groups, objects }` (`src/features/editor-3d/objects/scene-object.types.ts:19-23`), and that shape flows through the editor store, the undo history (`store/history-store.ts:89-111`), the scene file (`objects/scene-file.ts`, version 2), the clipboard, the local draft (`data-client/clients/local-storage`), the cloud scene (`app/api/projects/[projectId]/scene/route.ts`, `features/server/projects/projects.validators.ts:44-56`) and the editor page (`pages/editor/hooks/use-scene-autosave.ts`, `stores/current-project-store.ts:49-51`).

## Proposed approach

Summary (details and file-level steps in the plan):

1. **Data model**: a new `SceneCategory { id, name }` and a `categories` array in `SceneDocument`. Membership is a `categoryId: string | null` on `SceneGroup` and on `SceneObjectBase` (same pattern as `groupId`); a grouped object always has `categoryId: null`, and its category is its group's. The order inside a category comes from the existing `groups`/`objects` array order, so the reorder commands keep working.
2. **Persistence**: scene file v3 (`categories` + `categoryId`), parsed leniently so v1/v2 files, old drafts and old cloud scenes load with no categories. Categories travel through the history, drafts, cloud save/load and the dirty check.
3. **Commands** (`editor-3d/api/category-commands.ts`): create, rename, delete (contents move to the root), reorder categories, move an item into a category or to the root; plus a name validation query. Existing commands keep the invariants: reordering next to an item in another container moves the item into that container; grouping, ungrouping, duplicating and pasting within the same project keep categories. The clipboard records which project the objects were copied from (the editor page sets the scene id to the project id), and a paste from another project puts everything at the root.
4. **Panel**: the list becomes a folder tree (categories, then root groups, then root objects), with collapsible categories (collapsed by default) and groups (expanded by default), auto-expand and scroll on selection, a "new category" button with a modal, inline rename with validation, delete with a confirmation dialog, and drag and drop into/out of categories.

Rejected:

- Categories hold an ordered `itemIds` list: duplicates the order already stored in `groups`/`objects`, and every remove/ungroup/undo would have to clean it up.
- Categories as UI-only state in the panel: the user wants them saved, exported and undoable.
- Letting grouped objects have their own category: the user decided objects follow their group.

## Acceptance criteria

- [ ] The objects list shows, top to bottom: categories (folder icon, in their order), then uncategorized groups, then uncategorized objects. A category contains its groups, then its ungrouped objects. Categories never nest.
- [ ] A new scene (and every existing scene/file/draft/cloud project from before this change) has no categories, and all its objects and groups are at the root.
- [ ] A "new category" button in the objects column opens a modal with a name input. Creating adds the category at the end of the categories, collapsed. An empty name or a name already used by another category shows an error in the modal and nothing is created.
- [ ] Double-clicking a category name shows an inline input; Enter saves, Escape/blur without saving keeps the old name; an empty or duplicate name shows an error and isn't applied.
- [ ] Each category has a delete control. It opens a confirmation dialog saying the contents move to the root; confirming removes the category and its groups/objects appear at the root, untouched in the 3D view; cancelling changes nothing.
- [ ] Dragging an uncategorized group or ungrouped object onto a category row (expanded or collapsed) moves it into that category. Dragging it next to a group/object inside a category puts it there, at that position. Dragging an item out of a category to the root area (or next to a root item of the same kind) makes it uncategorized.
- [ ] Objects that belong to a group can only be reordered within their group; they can't be dropped into a category or the root on their own.
- [ ] Categories can be reordered by dragging them among categories.
- [ ] Categories and groups have an expand/collapse toggle. Categories start collapsed, groups start expanded. The state is not saved: reloading the page or opening another project resets it.
- [ ] Selecting an object or group in the 3D view whose category (and group) is collapsed expands them and scrolls the list so the selected row is visible.
- [ ] Every category change (create, rename, delete, move in/out, reorder) is one undo step, and redo works.
- [ ] Duplicating (Ctrl/⌘ + D) or copy/pasting within the same project (also from another tab of the same project, or after reloading it) puts the copies in the same category as the originals (a copy of an object from a partially copied group goes to that group's category).
- [ ] Copy/pasting objects or groups from one project into another (same tab after navigating, or another tab) puts the copies at the root, even when the target project has a category with the same id or name. Pasting never creates categories.
- [ ] Categories and memberships survive a page reload (local draft), a cloud save + reopen, and an export + import of the JSON file. Category changes mark a cloud project as having unsaved changes.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass; `pnpm script:detect-dead-code` reports no new unused files/exports.
- [ ] `docs/specs/` describes the categories, the tree, the drag and drop rules and the scene file v3.

## Open questions

None. All resolved; the user approved the plan with these decisions:

1. **Placement and labels** (accepted default): the "Nueva categoría" button (folder-plus icon + label) goes in the header row of the "Objetos" section, right-aligned next to the title; the delete control is a trash icon at the end of each category row. Spanish strings as proposed in plan T5.
2. **Clicking a category name** (accepted default) toggles expand/collapse (a category has nothing to select). Double click still renames.
3. **Name uniqueness** (accepted default) is checked on the trimmed name, case-insensitively ("Cocina" and "cocina " clash).
4. **Grouping** (accepted default): Ctrl/⌘ + G on objects that all share the same category creates the group in that category; mixed or uncategorized sources create it at the root. **Ungrouping** leaves the objects in the group's category.
5. **Pasting into another project** (resolved by the user, decision 9): the copies always go to the root, regardless of whether a category with the same id or name exists in the target project. Categories are never created by pasting.
6. **Empty categories** (accepted default) are kept (unlike groups, which disappear when empty), and an expanded empty category shows a short "drag objects here" hint.
7. **Multiple selection from the 3D view** (accepted default): only the first selected row is revealed (its category and group expanded), as the scroll does today.

## QA review

(qa writes it in the plan)
