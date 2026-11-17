# Objects list and categories

The "Objetos" column of the side panel (`SceneObjectsList`) shows the scene as a folder tree: categories (one-level folders), then the groups (pieces of furniture) and ungrouped objects without a category. Categories only organize the list: they have no effect on the 3D view. They're scene data, so they're undoable, saved in the local draft and the cloud, exported/imported in the JSON file and kept by duplicate and copy/paste.

## Data model

`objects/scene-object.types.ts` and `core/types.ts`:

```ts
type SceneCategory = { id: string; name: string };
type SceneGroup = { id: string; name: string; categoryId: string | null };
// SceneObjectBase: groupId: string | null; categoryId: string | null;
type SceneDocument = { categories: SceneCategory[]; groups: SceneGroup[]; objects: SceneObject[] };
```

Invariants (enforced by every command and by `parseSceneDocument`):

- A `categoryId` always points to an existing category, otherwise it's `null` (= root).
- A grouped object (`groupId !== null`) always has `categoryId: null`: it follows its group. Its **effective category** is `getObjectCategoryId({ object, groups })` (`api/category-utils.ts`, exported from `~/features/editor-3d`).
- Categories stay when they're empty (unlike groups).
- The order inside a container (a category or the root) is the order of the `groups`/`objects` arrays; the order of the categories is the `categories` array. There's no `itemIds` list on categories.
- Names are unique, compared trimmed and case-insensitively, and never empty. `getCategoryNameError` returns `"empty" | "duplicate" | null`; it's used by the commands and by `editorQueries.getCategoryNameError({ name, categoryId? })` (the UI maps it to its own strings). Duplicate names coming from a file are kept as they are.

History snapshots `categories` together with `groups`/`objects`, and `subscribeToScene` fires when any of the three changes.

## Persistence and backward compatibility

- Scene file **v3** (`objects/scene-file.ts`, `SCENE_FILE_VERSION = 3`) adds `categories` and `categoryId`. `parseSceneDocument({ categories?, groups, objects })` is lenient: a missing `categories` (v1/v2 files, old drafts, old cloud scenes) is `[]`, invalid items are dropped (first one wins for a repeated id), a non-string `categoryId` is `null`, and the invariants above are applied.
- Local drafts are written as raw `version: 3` (`RawSceneDraft.categories?: unknown`); v2 drafts load with no categories.
- Cloud: the backend defaults a missing `categories` to `[]` (a non-array one is a 400), and its scene routes return `categories`.
- The editor page's dirty check (`serializeSceneDocument`, `useSceneSnapshot` in `project-controls.tsx`) includes the categories.

## Commands (`api/category-commands.ts`)

All call `recordChange()` and do nothing (no history entry) when the input is invalid or nothing changes.

- `createCategory(name): string | null`: appends `{ id, name: name.trim() }`, returns its id.
- `renameCategory(categoryId, name)`: coalesced per category (`rename-category:<id>`).
- `deleteCategory(categoryId)`: removes it and sets `categoryId: null` on its groups and objects, keeping their order, in one undo step. Nothing is deleted from the scene.
- `moveCategoryInList(categoryId, { position, targetId })`: reorders the categories (`moveItem` from `list-order-commands.ts`).
- `moveItemToCategory({ itemId, itemKind: "group" | "object", categoryId })`: sets the category (`null` = root) and moves the item to the end of its array, so it shows last in the destination. No-op for a grouped object or a missing category.
- `moveSelectionToCategory(categoryId)`: moves the **selection items** into the category (`null` = root) in one `recordChange()`/`setState` (one undo step). The selection items come from `getSelectionItems({ groups, objects, selectedObjectIds })` (`api/category-utils.ts`, exported from `~/features/editor-3d`): the selected ungrouped objects plus the group of each selected grouped object, once each, in array order. Each item not already in the category is moved to the end of its array, keeping their relative order; items already there keep their position. No-op for a missing category, an empty selection, or when every item is already there. The selection doesn't change.

Existing commands keep the invariants:

- `moveGroupInList` / `moveObjectInList`: the moved item takes the target's `categoryId`, so dropping next to an item of another container moves it there. `moveObjectInList` only reorders two ungrouped objects or two objects of the same group (never changes the grouping).
- `groupObjects`: the new group gets the effective category shared by all the grouped objects and that category's name (`MLM-82`), or `null` and the name "Mueble" (`groupLabel` in `editor-api.content.ts`) if they differ or have none. No number is added, so group names can repeat. `ungroupObjects`: the freed objects get the group's category.
- Duplicate and paste (`createObjectCopies`, sources normalized by `getCopySources`): every copy (object or group) keeps the exact name of its source (`MLM-58`: no number is added, so names can repeat; only new objects get a numbered name through `createUniqueName`; new groups are named as `groupObjects` above). Copied groups keep their `categoryId`; an ungrouped copy keeps the source's effective category (a copy of an object from a partially copied group goes to that group's category). Only ids listed in `targetCategoryIds` are kept, the rest become `null`. Pasting never creates categories.
- `removeObjects` keeps the categories; `clearScene`, `importSceneFile` and `restoreScene` replace them.

### Cross-project paste

The editor store has a `sceneId` (not part of the document, the history or the file), set by the editor page (`use-scene-autosave.ts`) with `editorCommands.setSceneId()` before restoring a project. It identifies the local draft, not the URL: signed-in users get the project id, anonymous users the fixed `ANONYMOUS_SCENE_ID` (`"anonymous"`), since they share one draft whatever the URL is and `/` sends them to a new project id every visit. `copyObjects` writes it into the clipboard text as an extra top-level `"sourceSceneId"` field (the text is still a valid scene file) and adds the categories the copied items reference, only so `parseSceneFile` keeps their `categoryId`s. `pasteObjects` keeps the categories only when `sourceSceneId` equals the current `sceneId` (same project, also from another tab or after a reload); otherwise (another project, or clipboard text without the field) every copy goes to the root.

## Panel

Files under `src/features/editor-panel/`:

- `getObjectsTree` (`src/features/editor-3d/objects/objects-tree.ts`, exported from `~/features/editor-3d` so the cutlist follows the same order): builds `{ categories: [{ category, groups, objects }], groups, objects }` from the scene arrays.
- `components/scene-objects-list.tsx`: renders categories, then root groups, then root objects; owns the expansion state, the reveal on selection and the root drop zone. The "Nueva categoría" button goes in the section header (`PanelSection`'s `actions` slot).
- `components/category-list-item.tsx`: drag handle, `CollapseToggle`, folder icon + name (click toggles after `NAME_CLICK_TOGGLE_DELAY_MS` (250 ms), so a double click cancels it and renames with `CategoryRenameInput` without flashing the contents; the chevron toggles immediately), `DeleteCategoryButton`; then its groups and ungrouped objects, indented, or an "empty category" hint.
- `components/group-list-item.tsx`: like before plus a `CollapseToggle`; its name still selects the group. `object-list-item.tsx` is shared by every object row.
- `components/create-category-button.tsx`: button + `Modal` with a form; errors ("Escribe un nombre", "Ya existe una categoría con ese nombre") keep it open; closing discards the name and the error.
- `components/category-rename-input.tsx`: inline rename with validation (Enter with an invalid name shows the error and keeps the field; blur discards an invalid name; Escape cancels). Groups and objects keep the plain `RenameInput` primitive.
- `components/delete-category-button.tsx`: trash button + `AlertDialog` (red confirm) explaining that the contents move to the root.
- `hooks/use-category-name-validation.ts`: maps `getCategoryNameError` to the messages.
- All strings are in `editor-panel.content.ts` (`objectsList`, `categories`).

### Expand/collapse and reveal on selection

`hooks/use-objects-list-expansion.ts` is React state of `SceneObjectsList` (not a store), so it's never saved and resets when the editor page remounts (reload, another project). Categories start collapsed (`expandedCategoryIds`), groups expanded (`collapsedGroupIds`). Collapsed rows don't render their children. The chevron (`CollapseToggle`) has `aria-expanded` and the label "Expandir/Contraer <name>".

When the selected row changes (the selected group, or the first selected object), the list expands the item's effective category and, for an object of a group, the group. This is done while rendering (the "adjust state when a value changes" pattern, tracked with `revealedItemId`), so the row is in the DOM when the scroll effect runs `scrollIntoViewWithin` on `[data-list-item-id]`. Toggling by hand doesn't change the selection, so it never scrolls.

### Drag and drop

Native HTML drag and drop. `utils/list-drag-state.ts` holds the dragged item (`{ id, listId, isSelectionDrag }`) and the active drop target, shared by:

- `hooks/use-sortable-list-item.ts`: drop before/after an item of the **same list** (`DropIndicator`). Optional `dropInto` makes the same element also accept items of other lists dropped into it.
- `hooks/use-list-drop-zone.ts`: drop "into" an element (highlight while hovered).

List ids (`utils/objects-list-ids.ts`): `"categories"` for categories, `"groups"` for every group, `"ungrouped-objects"` for every ungrouped object (in any category or at the root), and the group id for the objects of a group. So groups and ungrouped objects can be reordered across containers, and objects of a group only within it.

Drags an item doesn't accept aren't handled, so they bubble to the parent: a category `li` (sortable among categories, and drop-into for `"groups"`/`"ungrouped-objects"` → `moveItemToCategory(..., categoryId)`, also when collapsed), then the root `<ul>` (drop-into for the same lists → `moveItemToCategory(..., null)`; it fills the column, so the empty space below the rows is a drop area). Only the target that last accepted the drag shows its feedback. A grouped object dragged out of its group, or a category dropped on groups/objects, is never accepted. Drops clear the drag state themselves, because an item moved to another container is mounted again and its `dragend` never reaches React.

**Selection drags.** A row passes `isPartOfSelection` to `useSortableListItem` (an object row whose object is in `selectedObjectIds`, computed from the ids and not from the `isSelected` highlight; a group row with at least one selected object). Dragging such a row while the selection resolves to **2 or more** selection items sets `isSelectionDrag: true`; every other drag (unselected row, or a selection of one item: one object, one whole group, several objects of the same group) is a normal single-item drag. A selection drag never reorders: no row accepts it (`canDrop()` is `false`, so no `DropIndicator`), and it bubbles to the nearest drop zone created with `acceptsSelectionDrags: true` (a category row via `dropInto`, or the root `<ul>`), which accepts it whatever its `listId` and shows its "drop into" highlight. So dropping it on any row moves the selection into that row's container (the row's category, or the root). `moveDraggedItemToCategory` sends selection drags to `moveSelectionToCategory` and the rest to `moveItemToCategory`. Category drags are never selection drags. The drag image is still only the dragged row.

## Extending

- Another way to assign a category (inspector, context menu…) should call `moveItemToCategory` (one item) or `moveSelectionToCategory` (the selection), never set `categoryId` directly.
- A new drop zone that should take the whole selection passes `acceptsSelectionDrags: true` to `useListDropZone` and calls `moveDraggedItemToCategory` on drop.
- A new command that creates groups or objects must set `categoryId` following the invariants (grouped objects `null`).
- Category-level actions (hide all, select contents) would go in `category-list-item.tsx`, using the tree's `groups`/`objects`.
- Row marks: object and group rows show `CutlistExcludedMark` (before the visibility button) when their own `isExcludedFromCutlist` is on (see `cutlist.md`). Other per-row marks go in the same spot.
