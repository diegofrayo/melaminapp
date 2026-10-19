# mlm-22: Categories (folders) in the objects list, and collapsible groups

- **Task**: `docs/tasks/mlm-22-objects-list-categories.md`
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-19
- **Branch**: feat/mlm-22-objects-list-categories
- **Ship**: branch + PR

## Goal

In a big project the user can organize the objects list in categories (one-level folders) that contain whole groups (pieces of furniture) and ungrouped objects, collapse categories and groups, and find things fast: selecting something in the 3D view opens its folder and scrolls to it. Categories are scene data: saved in the draft and the cloud, exported/imported in the JSON file, copied with the objects and undoable.

## Context

**Scene data.** `SceneDocument = { groups, objects }` (`src/features/editor-3d/objects/scene-object.types.ts:19-23`). Objects reference their group with `groupId` (`core/types.ts:20-21`, `SceneObjectBase`). The store (`store/editor-store.ts`) holds `groups`, `objects`, `selectedObjectIds`. The array order is the list order: `api/list-order-commands.ts` (`moveObjectInList`, `moveGroupInList`, `moveItem`) reorders the arrays, and it has no effect in 3D.

**History.** `store/history-store.ts` snapshots `{ groups, objects }` by reference (`getCurrentDocument`, `:89-93`), compares both arrays in `endTransaction` (`:52-60`) and restores both in `restoreDocument` (`:102-111`).

**Where `{ groups, objects }` flows** (all need `categories`):

- `objects/scene-file.ts`: `serializeSceneFile`, `parseSceneFile`, `parseSceneDocument` (drops invalid items, dangling `groupId`s and empty groups), `SCENE_FILE_VERSION = 2` with a version log (`:7-13`).
- `api/scene-commands.ts:22-39` (`restoreScene`, `importSceneFile`, `clearScene`), `api/queries.ts:36-55` (`getSceneDocument`, `exportSceneFile`, `subscribeToScene` only fires on `objects`/`groups` changes), `api/hooks.ts` (`useSceneGroups`, `useSceneObjects`).
- `api/object-commands.ts:22-34` (`addObject` builds the object literal with `groupId: null`).
- Clipboard: `store/clipboard.ts` serializes a `SceneDocument` with `serializeSceneFile` and reads it back with `parseSceneFile`, so anything not in the file is dropped on paste. `api/clipboard-commands.ts:11-49`, `api/objects-commands.ts:89-109` (`duplicateObjects`) and `api/copy-objects.ts:46-86` (`createObjectCopies`: new ids, groups recreated only when whole).
- Grouping: `api/group-commands.ts:9-47` (`groupObjects`, `ungroupObjects`).
- Data client: `data-client/common/types.ts:6-37` (`SceneDraft`, `CloudProjectScene`, `SaveSceneDraftParams`), `clients/local-storage/common/local-storage.types.ts` (`RawSceneDraft`, `version: 2`), `clients/local-storage/routes/scene-drafts/data-mapper.ts`, `clients/next-api/common/next-api.types.ts:8-11`, `clients/next-api/routes/cloud-projects/endpoints/find-scene.ts`.
- Server: `features/server/projects/projects.types.ts:12-17` (`ProjectSceneFile`), `projects.validators.ts:44-56` (`parseProjectSceneFile`, shape check only), `app/api/projects/[projectId]/scene/route.ts:29-32` (GET returns `{ groups, objects }`), `features/pages/editor/editor.loader.server.ts:22-29` and `editor.types.ts` (`EditorPageProject`).
- Editor page: `pages/editor/hooks/use-scene-autosave.ts:46-49, :68, :109-113`, `stores/current-project-store.ts:49-51` (`serializeSceneDocument`, the dirty-check snapshot), `components/project-controls.tsx:39-49` (snapshot from `useSceneGroups`/`useSceneObjects`).

**Objects list.** `src/features/editor-panel/components/scene-objects-list.tsx` (237 lines, close to the 300 limit) renders `GroupListItem`s then root `ObjectListItem`s; `GroupListItem` (`:124-232`) has the drag handle, the inline `RenameInput` on double click (local `isRenaming` state), the `VisibilityToggle` and always-rendered children. The list scrolls to the first selected row on selection change (`:55-65`, `utils/scroll-into-view-within.ts`, rows found by `data-list-item-id`). Drag and drop is `hooks/use-sortable-list-item.ts`: native HTML DnD, a module-level `draggedItem = { id, listId }`, items accept only drags of the same `listId` (`canDrop`, `:96-98`); unaccepted drags bubble to the parent `li` (`:69-70`). List ids today: `"groups"`, `"ungrouped-objects"`, and the group id for the objects of a group. `ObjectListItem` (`components/object-list-item.tsx`) is shared by root and group objects. Strings live in `editor-panel.content.ts` (`objectsList`).

**Primitives** (`src/components/primitive`): `Modal` (used by `pages/home/components/rename-project-modal.tsx` with a form, `TextInput` and an error `Paragraph`), `AlertDialog` (used by `editor-toolbar/components/scene-actions.tsx` for "new scene"), `RenameInput` (Enter/blur save, Escape cancels, silently ignores empty/unchanged names; no error support). Icons: `icon-catalog/library-icons.ts` has `FOLDER` (lucide `FolderOpenIcon`), `CHEVRON_DOWN`, `TRASH`, `PLUS`; no `CHEVRON_RIGHT` or folder-plus yet. Editor shortcuts already ignore key events from form fields and open dialogs (mlm-19/mlm-20), so typing in the modal is safe.

## Approach

### Data model

```ts
// objects/scene-object.types.ts
export type SceneCategory = {
	id: string;
	name: string;
};

export type SceneGroup = {
	id: string;
	name: string;
	categoryId: string | null;
};

export type SceneDocument = {
	categories: SceneCategory[];
	groups: SceneGroup[];
	objects: SceneObject[];
};

// core/types.ts, in SceneObjectBase
// Category of an ungrouped object. Always `null` for grouped objects: they follow their group's category
categoryId: string | null;
```

Invariants, enforced by every command and by `parseSceneDocument`:

- A `categoryId` always points to an existing category (otherwise it's `null`).
- An object with `groupId !== null` has `categoryId === null`. Its **effective category** is its group's `categoryId`.
- Categories stay when they're empty (unlike groups).
- The order of the items inside a container (a category or the root) is the order of the `groups`/`objects` arrays, so `moveItem` keeps working; the order of categories is the `categories` array.

A small pure helper, `getObjectCategoryId({ object, groups }): string | null` (effective category), is used by the commands and exported for the panel (reveal on selection).

### Scene file v3

`SCENE_FILE_VERSION = 3` ("adds categories"). `parseSceneDocument` takes `categories?: unknown` (missing in v1/v2 files, old drafts and old cloud scenes → `[]`), keeps valid `{ id: string, name: string }` items (first one wins for a repeated id), reads `categoryId` from groups and objects (non-string → `null`), and then applies the invariants above. Duplicate names coming from a file are kept as they are; uniqueness is only enforced when creating/renaming.

### Commands

New `api/category-commands.ts`, spread into `editorCommands`:

- `createCategory(name: string): string | null`: validates, appends `{ id: crypto.randomUUID(), name: name.trim() }` to `categories`, returns its id (`null` and no change when invalid).
- `renameCategory(categoryId: string, name: string): void`: validates (excluding itself), `recordChange({ coalesceKey: \`rename-category:${categoryId}\` })`.
- `deleteCategory(categoryId: string): void`: removes it and sets `categoryId: null` on its groups and objects, in one undo step. The array order is kept, so the contents land at the root in their current relative order.
- `moveCategoryInList(categoryId: string, { position, targetId }: MoveInListParams): void`: reuses `moveItem`.
- `moveItemToCategory({ itemId, itemKind, categoryId }: MoveItemToCategoryParams): void`, with `itemKind: "group" | "object"` and `categoryId: string | null` (`null` = root): sets the category and moves the item to the end of its array (so it shows last in the destination). No-op for a grouped object or when nothing changes.

New query `editorQueries.getCategoryNameError({ name, categoryId? }): CategoryNameError | null` with `export type CategoryNameError = "empty" | "duplicate"` (trimmed, case-insensitive comparison, `categoryId` excluded for renames). The commands use the same check, so they never create an invalid state even if the UI misses it. The UI maps the error to its own strings.

Existing commands:

- `moveGroupInList` / `moveObjectInList`: the moved item also takes the target's `categoryId` (one `recordChange`), so dropping next to an item of another container moves it there. `moveObjectInList` becomes a no-op unless both objects are ungrouped, or both are in the same group (today the UI enforces it; now the command does too).
- `groupObjects`: the new group gets the effective category shared by all the grouped objects, or `null` if they differ; the grouped objects get `categoryId: null`.
- `ungroupObjects`: the freed objects get their old group's `categoryId`.
- `createObjectCopies` (duplicate and paste): copied groups keep the source group's `categoryId`; an ungrouped copy keeps the source's effective category (so a copy of an object from a partially copied group goes to that group's category). A new `targetCategoryIds: string[]` param lists the categories the copies may keep; any other id becomes `null`. `duplicateObjects` passes the current categories' ids; `pasteObjects` passes them only for a same-project paste and `[]` otherwise, so a paste from another project lands entirely at the root (user decision, task decision 9), even if a category with the same id or name exists there.
- **Detecting a cross-project paste**: the editor-3d feature doesn't know the project today, and the module-level clipboard (`store/clipboard.ts`) survives client-side navigation between projects in the same tab, so neither "is it the in-memory content" nor "do the category ids exist" tells the projects apart. Instead:
  - The editor store gets a `sceneId: string | null` (initially `null`; not part of `SceneDocument`, not in the history, not exported). A new `editorCommands.setSceneId(sceneId: string): void` sets it; the editor page calls it with `projectId` in `use-scene-autosave` right before it restores the project's scene (every project, signed-in or anonymous, has a URL id).
  - `copyObjects` passes the current `sceneId` to `setClipboardContent`, which keeps it in `ClipboardContent` as `sourceSceneId` and writes it into the clipboard text as an extra top-level `"sourceSceneId"` field next to the scene file fields (`parseSceneFile` ignores unknown fields, so the text stays a valid scene file). `readClipboardContent` reads it back leniently (missing or not a string → `null`).
  - `pasteObjects` treats the paste as same-project only when `content.sourceSceneId !== null && content.sourceSceneId === sceneId`. So pasting in another tab of the same project, or after reloading it, keeps the categories; pasting after navigating to another project in the same tab, in another tab, or text without the field (older clipboard contents) goes to the root.
- `copyObjects`: the clipboard document still includes the categories the copied items reference (effective category), only because `parseSceneFile` (used when the text comes from another tab or after a reload) drops `categoryId`s that point to categories missing from the document. Pasting never creates categories: the pasted document's `categories` are only used for that parse, never added to the scene.
- `removeObjects`, `clearScene`, `importSceneFile`, `restoreScene`: `removeObjects` keeps the categories; the other three replace `categories` too.

### Panel

- **Tree**: a pure `utils/get-objects-tree.ts` builds `{ categories: [{ category, groups: [{ group, objects }], objects }], groups: [{ group, objects }], objects }` from the hooks' arrays, so components stay small. Render order: categories, root groups, root objects. Inside a category: its groups, then its ungrouped objects, indented like group children today.
- **Rows**: `CategoryListItem` (drag handle, chevron toggle, folder icon + name as a button: click toggles, double click renames; trash button), `GroupListItem` (extracted to its own file, plus a chevron toggle; its name button still selects the group), `ObjectListItem` (unchanged except DnD). The chevron is a shared `CollapseToggle` (`aria-expanded`, label "Expandir"/"Contraer" + name).
- **Expansion state**: a `use-objects-list-expansion.ts` hook with React state in `SceneObjectsList` (not a module store, so it resets when the editor page remounts for another project): `expandedCategoryIds` (collapsed by default) and `collapsedGroupIds` (expanded by default). Ids that no longer exist are harmless.
- **Reveal on selection**: when the selected row changes (`selectedItemId`, as today), expand the effective category of the selected item and, if the target row is an object inside a group, that group; then scroll to the row **after** it's rendered (the expansion is a state update, so the scroll must wait for the next commit, e.g. a "pending scroll id" ref consumed by an effect that runs after the expansion render). Manually toggling a category or group never scrolls.
- **Create**: `PanelSection` gets an optional header actions slot; the "Objetos" section puts a "Nueva categoría" button there that opens a `Modal` with a form (`TextInput`, error `Paragraph`, Cancel/Create), following `rename-project-modal.tsx`. Submit validates with `getCategoryNameError`; errors keep the modal open.
- **Rename**: `RenameInput` gets an optional `validate?: (name: string) => string | null` prop: on Enter an error message keeps the input open and shows the message (with `aria-invalid`), on blur an invalid name is discarded (old name kept), Escape cancels. Without `validate` it behaves exactly as today (existing callers unchanged).
- **Delete**: the trash button opens an `AlertDialog` (red confirm, like "new scene") with the "contents move to the root" message; confirm calls `deleteCategory`.
- **Drag and drop**: the shared module-level drag state gains a `kind`. List ids change so that reordering across containers is "same list": all groups share `"groups"` and all ungrouped objects share `"ungrouped-objects"` wherever they are; objects of a group keep the group id; categories use `"categories"`. On top of the sortable behavior (before/after with `DropIndicator`), two "drop into" targets accept `"groups"` and `"ungrouped-objects"` drags that no item handled (the bubbling rule already in the hook): the category `li` (→ `moveItemToCategory(..., categoryId)`, highlighted while hovered, works collapsed) and the root `<ul>` (→ `moveItemToCategory(..., null)`). A category `li` is both a sortable item for `"categories"` and a drop-into target for groups/objects, so the hook must support both on one element (a single `onDragOver` deciding by the dragged item's list id), not two hooks fighting over the same handlers.

Rejected:

- `itemIds` on categories: duplicates the array order and needs cleanup on every remove/ungroup/undo.
- A module-level zustand store for the expansion state: it would survive switching projects; React state in the list resets with the page.
- Selecting all the contents when clicking a category: not requested, and it would conflict with the toggle on click.
- Recreating missing categories on paste into another project: unexpected new folders; the user chose the root (task decision 9).
- Keeping the category on a cross-project paste when a category with the same id exists in the target: the user wants the root regardless.
- Detecting a cross-project paste by "the text matches the in-memory clipboard": the in-memory content survives navigating to another project in the same tab, and another tab of the same project would count as a different project.
- A random scene id regenerated by `restoreScene`: reloading or syncing the same project would count as another project.

## Out of scope

- Hiding/showing a whole category (eye toggle on the category row), selecting a category's contents, item counts on collapsed categories.
- Assigning categories from the inspector, the 3D context menu or keyboard shortcuts.
- Persisting the expanded/collapsed state.
- Showing the category in the inspector header (today it shows "en <group>").
- Multi-item drag (one row at a time, as today).

## Open questions

None. The user approved the plan: the defaults in the task's "Open questions" (placement, labels, click-to-toggle, case-insensitive uniqueness, grouping/ungrouping rules, empty categories, multiple selection reveal) are accepted as written, and cross-project paste always goes to the root (task decision 9).

## Tasks

### T1: Categories in the scene document, scene file v3 and persistence

- **Status**: done
- **Files**:
  - `src/features/editor-3d/objects/scene-object.types.ts` (edit)
  - `src/features/editor-3d/core/types.ts` (edit)
  - `src/features/editor-3d/store/editor-store.ts` (edit)
  - `src/features/editor-3d/store/history-store.ts` (edit)
  - `src/features/editor-3d/objects/scene-file.ts` (edit)
  - `src/features/editor-3d/api/scene-commands.ts`, `api/queries.ts`, `api/hooks.ts`, `api/object-commands.ts`, `api/index.ts`, `index.ts` (edit)
  - `src/features/data-client/common/types.ts`, `clients/local-storage/common/local-storage.types.ts`, `clients/local-storage/routes/scene-drafts/data-mapper.ts`, `clients/next-api/common/next-api.types.ts`, `clients/next-api/routes/cloud-projects/endpoints/find-scene.ts` (edit, only if needed)
  - `src/features/server/projects/projects.types.ts`, `projects.validators.ts`, `src/app/api/projects/[projectId]/scene/route.ts` (edit)
  - `src/features/pages/editor/editor.types.ts`, `editor.loader.server.ts`, `hooks/use-scene-autosave.ts`, `stores/current-project-store.ts`, `components/project-controls.tsx` (edit)
- **Depends on**: none
- **Steps** (mostly mechanical; the type-checker finds the call sites):
  1. Add `SceneCategory`, `categoryId` on `SceneGroup` and `SceneObjectBase`, and `categories` on `SceneDocument` (signatures in "Approach"). Comment the grouped-object rule on `SceneObjectBase.categoryId`.
  2. Editor store: add `categories: []`. History: snapshot, compare (`endTransaction`) and restore `categories` together with `groups`/`objects`; update the NOTE about array references.
  3. `scene-file.ts`: version 3 with a line in the version log; `serializeSceneFile` writes `categories`; `parseSceneFile` passes `data["categories"]`; `parseSceneDocument` accepts `categories?: unknown`, adds `parseCategories`, reads `categoryId` on groups/objects and applies the invariants (dangling ids → `null`, grouped objects → `null`). Update the doc comment of `parseSceneDocument`.
  4. `restoreScene`, `importSceneFile`, `clearScene` set `categories`; `getSceneDocument`, `exportSceneFile` include it; `subscribeToScene` also fires when `categories` changes. Add `useSceneCategories()` and export it and `SceneCategory` from `api/index.ts`/`index.ts`. `addObject` sets `categoryId: null`.
  5. Data client: `SceneDraft`, `CloudProjectScene`, `SaveSceneDraftParams` get `categories: SceneCategory[]`. `RawSceneDraft` gets `categories?: unknown` (drafts saved before this change don't have it) and the mapper writes it (bump the raw `version` to 3 and accept 2 when reading, or keep 2 and document why; either way old drafts must load). `GetCloudProjectSceneResponse` gets `categories?: unknown[]`; `findScene` passes it.
  6. Server: `ProjectSceneFile.categories: unknown[]`; `parseProjectSceneFile` defaults a missing `categories` to `[]` and rejects a non-array one with the same 400; the GET route returns `categories: result.sceneFile?.categories ?? []`; the loader and `EditorPageProject` carry `categories`.
  7. Editor page: `use-scene-autosave` passes `categories` to `parseSceneDocument`, saves it in the draft and restores `{ categories: [], groups: [], objects: [] }` as the empty scene; `serializeSceneDocument` includes `categories`; `project-controls` builds its snapshot with `useSceneCategories()` too.
- **Acceptance criteria**:
  - [ ] An exported scene file has `"version": 3` and a `"categories": []` array; groups and objects have `"categoryId": null`.
  - [ ] Importing a v2 file (exported before this change) works and shows the same list as before.
  - [ ] Importing a hand-edited v3 file with a category and a group/object referencing it keeps the reference; a `categoryId` pointing to a missing category becomes `null`; a grouped object with a `categoryId` gets `null`.
  - [ ] An existing local draft and an existing cloud project (saved before this change) open with all their objects and groups, unchanged.
  - [ ] Undo/redo, autosave and cloud save behave as before (no categories exist yet in the UI).
  - [ ] `pnpm build:ts`, `pnpm lint` pass.

- **Notes**: Local drafts are written as raw `version: 3` (`RawSceneDraft.version: 2 | 3`, `categories?: unknown`); the mapper doesn't check the version, so v2 drafts load with no categories. `scene-file.ts` now also exports `createSceneFile(document)` (used by `serializeSceneFile` and by the clipboard to add `sourceSceneId`). `parseProjectSceneFile` defaults a missing `categories` to `[]` and rejects a non-array one. `ProjectControls` hit the 150-line limit, so its dirty-check snapshot moved to a file-level `useSceneSnapshot()` hook. A new project (`project === null`) still counts as unsaved only when it has objects, as before.

### T2: Category commands and name validation

- **Status**: done
- **Files**: `src/features/editor-3d/api/category-commands.ts` (create), `src/features/editor-3d/api/category-utils.ts` (create: `getObjectCategoryId`, the name check shared by the commands and the query), `api/list-order-commands.ts` (edit: export `MoveInListParams`/`moveItem` for reuse, or move `moveItem` to `api/utils.ts`), `api/queries.ts`, `api/index.ts`, `index.ts` (edit)
- **Depends on**: T1
- **Steps**:
  1. Implement `createCategory`, `renameCategory`, `deleteCategory`, `moveCategoryInList`, `moveItemToCategory` as described in "Approach > Commands", each calling `recordChange()` right before `setState` and doing nothing (no history entry) when nothing changes or the input is invalid.
  2. Add `editorQueries.getCategoryNameError` and export `CategoryNameError`, `MoveItemToCategoryParams` (if the panel needs it) and `getObjectCategoryId` from `~/features/editor-3d`.
  3. Spread `categoryCommands` into `editorCommands`.
- **Acceptance criteria** (checkable from the browser console via the UI built later, or by reading the code; these become observable in T4-T6):
  - [ ] `createCategory("  Cocina ")` adds `{ name: "Cocina" }` at the end; `createCategory("")`, `createCategory("cocina")` afterwards return `null` and add no history entry.
  - [ ] `deleteCategory` leaves every group/object of the category with `categoryId: null`, in the same array order, and one undo restores the category and the memberships.
  - [ ] `moveItemToCategory` with a grouped object does nothing; with a group or an ungrouped object it sets the category and moves the item to the end of its array.
  - [ ] Renaming the same category several times in a row within a second is one undo step (coalesced).
  - [ ] `pnpm build:ts`, `pnpm lint` pass; knip reports no unused exports.

- **Notes**: `moveItem` and `MoveInListParams` are exported from `list-order-commands.ts` (not moved to `utils.ts`). `renameCategory` trims the name and is a no-op (no history entry) for a missing category, an unchanged name or an invalid one. `moveItemToCategory` also ignores a `categoryId` that doesn't exist. `CategoryNameError`, `MoveItemToCategoryParams` and `getObjectCategoryId` are exported from `~/features/editor-3d` as planned, so knip lists them as unused until the panel uses them in T4-T6 (the rest of the knip output is unchanged from `main`).

### T3: Keep categories in the existing scene commands

- **Status**: done
- **Files**:
  - `src/features/editor-3d/api/list-order-commands.ts`, `api/group-commands.ts`, `api/copy-objects.ts`, `api/objects-commands.ts`, `api/clipboard-commands.ts` (edit)
  - `src/features/editor-3d/store/editor-store.ts` (edit: `sceneId`), `store/clipboard.ts` (edit: `sourceSceneId`), `api/scene-commands.ts` (edit: `setSceneId`)
  - `src/features/pages/editor/hooks/use-scene-autosave.ts` (edit: call `setSceneId(projectId)`)
- **Depends on**: T2
- **Steps**:
  1. `moveGroupInList` / `moveObjectInList`: the moved item takes the target's `categoryId` (objects only when ungrouped); `moveObjectInList` refuses a grouped/ungrouped mix or different groups. Update the file's comment (reordering can now change the category, never the grouping).
  2. `groupObjects` / `ungroupObjects`: apply the category rules in "Approach > Commands".
  3. `createObjectCopies`: new `targetCategoryIds: string[]` param (in `CreateObjectCopiesParams`); copied groups keep their `categoryId`, ungrouped copies keep the source's effective category, ids not in `targetCategoryIds` become `null`. `duplicateObjects` passes the current categories' ids.
  4. Scene id: add `sceneId: string | null` (initially `null`) to the editor store, outside the history snapshot; add `editorCommands.setSceneId(sceneId: string): void` (no `recordChange`, it's not a scene change); in `use-scene-autosave`, call it with `projectId` before `restoreScene` in the restore effect. Comment on the store field why it exists (identify the project the clipboard content comes from).
  5. Clipboard store: `setClipboardContent` takes the source scene id too (object param, named type), keeps `sourceSceneId: string | null` in `ClipboardContent` and adds a top-level `"sourceSceneId"` to the text written to the system clipboard; `readClipboardContent` reads it back (missing/non-string → `null`). Update the comment at the top of the file.
  6. `copyObjects`: pass the current `sceneId`, and include in the clipboard document the categories referenced by the copied groups/objects (effective category), with a NOTE that they're only there so `parseSceneFile` keeps the `categoryId`s.
  7. `pasteObjects`: same project when `content.sourceSceneId !== null && content.sourceSceneId === sceneId`; then pass the current categories' ids as `targetCategoryIds`, otherwise `[]`. Never add `content.categories` to the scene. Update its doc comment (a paste from another project goes to the root).
- **Acceptance criteria** (observable once T4-T6 exist; QA checks them at the end):
  - [ ] Duplicating an object, a group, or a mix inside a category puts the copies in the same category; a copy of an object taken from a partially selected group lands in that group's category.
  - [ ] Copy + paste in the same project behaves like duplicate regarding categories, also when pasting in a second tab of the same project or after reloading the page. If the source category was deleted in the meantime, the copies go to the root.
  - [ ] Copying objects/groups that are in a category and pasting them into another project puts every copy at the root, both after navigating to the other project in the same tab and in another tab, and even when the target project has a category with the same name or the same id (e.g. a project created by importing the source project's exported file). No category is created by pasting.
  - [ ] The text written to the system clipboard is a valid scene file with an extra `"sourceSceneId"` field; pasting clipboard text without it (copied before this change) still works and goes to the root.
  - [ ] Pasting doesn't create a history entry beyond the paste itself, and `setSceneId` creates none (opening a project leaves undo empty, as today).
  - [ ] Grouping two objects of category A creates the group in A; grouping an object of A with one of B (or a root one) creates the group at the root. Ungrouping a group of A leaves its objects in A.
  - [ ] Undo after each of these restores the previous state in one step.
  - [ ] `pnpm build:ts`, `pnpm lint` pass.

- **Notes**: `getWholeGroups` was replaced by `getCopySources({ groups, objects, sourceObjects })`, which returns the whole groups plus the source objects with the objects of partially copied groups already ungrouped and given their group's category. Duplicate and copy both use it, so the clipboard document carries the effective category of those objects (otherwise `parseSceneFile` would drop it with the dangling `groupId`). `createObjectCopies` expects sources normalized that way. `moveObjectInList`/`moveGroupInList` record a change also when only the category changes (dropping right next to the item's current neighbour in another container).

### T4: Folder tree, collapsible categories and groups, reveal on selection

- **Status**: done
- **Files**:
  - `src/features/editor-panel/components/scene-objects-list.tsx` (edit: render the tree, own the expansion state, reveal + scroll effect)
  - `src/features/editor-panel/components/group-list-item.tsx` (create: extracted from `scene-objects-list.tsx`, plus the toggle)
  - `src/features/editor-panel/components/category-list-item.tsx` (create: read-only row + toggle; rename/delete come in T5, DnD in T6)
  - `src/features/editor-panel/components/collapse-toggle.tsx` (create)
  - `src/features/editor-panel/hooks/use-objects-list-expansion.ts` (create)
  - `src/features/editor-panel/utils/get-objects-tree.ts` (create)
  - `src/features/editor-panel/editor-panel.content.ts` (edit: `expand`, `collapse`, empty category hint)
  - `src/components/primitive/icon/icon-catalog/library-icons.ts` (edit: add `CHEVRON_RIGHT` = lucide `ChevronRightIcon`)
- **Depends on**: T1 (T2/T3 not needed to render, but categories can only be created after T5; to try T4 before T5, import a v3 file with categories)
- **Steps**:
  1. Build the tree with `getObjectsTree` and render it in the order of "Approach > Panel". Keep the existing `data-list-item-id` on every row (add it to category rows too) and the existing drag-to-reorder working as today for groups and objects (list ids are revisited in T6).
  2. Add the chevron toggle to categories (collapsed by default; clicking the name also toggles) and groups (expanded by default; the name button keeps selecting the group). Collapsed rows don't render their children. An expanded empty category shows the hint text.
  3. Replace the scroll effect with "reveal then scroll": on `selectedItemId` change, expand the effective category (`getObjectCategoryId`, or the group's `categoryId` for a group selection) and, when the target row is an object in a collapsed group, that group; scroll once the row is in the DOM. Toggling by hand must not scroll.
  4. Keep the "Mostrar todo" button and the empty-scene message as they are; every file stays under 300 lines.
- **Acceptance criteria** (use an imported v3 file with categories until T5 lands):
  - [ ] The list shows categories (folder icon), then root groups, then root objects; inside a category, its groups then its objects, indented.
  - [ ] Categories start collapsed and groups start expanded; each has a chevron with an accessible name ("Expandir …"/"Contraer …") and `aria-expanded`; clicking a category name toggles it; clicking a group name still selects the group.
  - [ ] With its category and group collapsed, double-clicking an object in the 3D view (single-object selection) expands both and scrolls the list to the object row; clicking a grouped object in 3D (group selection) expands the category and scrolls to the group row.
  - [ ] Collapsing/expanding by hand doesn't scroll the list and doesn't change the selection or the undo history.
  - [ ] Reloading the page or opening another project resets every category to collapsed and every group to expanded.
  - [ ] Reordering groups among root groups and objects within their list works as before.
  - [ ] `pnpm build:ts`, `pnpm lint` pass.

- **Notes**: The chevron uses the existing `CHEVRON_DOWN` icon rotated -90° when collapsed, instead of adding `CHEVRON_RIGHT` to `src/components/primitive/` (developer rule: primitives are vendored and must not be edited here). Reveal on selection is done while rendering (`revealedItemId` state + `expansion.expand(...)`, the "adjust state when a value changes" pattern) instead of a pending-scroll ref, so the expanded row is already in the DOM when the existing scroll effect runs on `selectedItemId`. Group rows now have a chevron, so object rows next to groups inside a category start ~22px further left than the group names. Not tried in a browser by the developer.

### T5: Create, rename and delete categories in the panel

- **Status**: done
- **Files**:
  - `src/features/editor-panel/components/panel-section.tsx` (edit: optional header actions slot)
  - `src/features/editor-panel/components/create-category-button.tsx` (create: button + `Modal` form)
  - `src/features/editor-panel/components/category-list-item.tsx` (edit: rename and delete)
  - `src/features/editor-panel/components/scene-objects-list.tsx` (edit: put the button in the section header)
  - `src/components/primitive/rename-input.tsx` (edit: optional `validate`)
  - `src/features/editor-panel/editor-panel.content.ts` (edit)
  - `src/components/primitive/icon/icon-catalog/library-icons.ts` (edit: add `FOLDER_PLUS` = lucide `FolderPlusIcon`)
- **Depends on**: T2, T4
- **Steps**:
  1. Header button "Nueva categoría" (`FOLDER_PLUS` icon + label, `SM`, ghost) right-aligned in the "Objetos" header, always visible (also in an empty scene). It opens a modal: title "Nueva categoría", `TextInput` "Nombre" (starts empty), buttons "Cancelar"/"Crear"; Enter submits. On submit, `getCategoryNameError` → show "Escribe un nombre" / "Ya existe una categoría con ese nombre" under the input and keep it open; otherwise `createCategory` and close. Closing discards the typed name and the error.
  2. `RenameInput.validate`: as in "Approach > Panel"; the error text is shown next to/below the input without breaking the row layout. Category double click → `RenameInput` with a `validate` that maps `getCategoryNameError({ name, categoryId })` to the same strings → `renameCategory`.
  3. Trash button at the end of the category row (accessible name "Eliminar categoría <name>") → `AlertDialog`: title `¿Eliminar la categoría "<name>"?`, description "Su contenido no se elimina: los muebles y objetos pasan a la raíz de la lista.", "Cancelar"/"Eliminar" (red) → `deleteCategory`.
  4. All strings in `editor-panel.content.ts` (the texts above are proposals; keep them unless the user changes them).
- **Acceptance criteria**:
  - [ ] The "Nueva categoría" button is visible in the "Objetos" header with and without objects in the scene.
  - [ ] Creating "Cocina" adds a collapsed "Cocina" category after the existing ones; undo removes it, redo brings it back.
  - [ ] Creating with an empty name, only spaces, or "cocina" when "Cocina" exists shows the matching error and creates nothing; Cancel/Esc/backdrop close the modal without creating, and reopening it shows an empty input with no error.
  - [ ] Double-clicking a category name shows the input with the name selected; Enter with a new valid name renames it (one undo step); Enter with an empty or duplicate name shows the error and keeps the input; Escape or blur with an invalid name restores the old name.
  - [ ] Renaming objects and groups works exactly as before (no validation, empty names ignored).
  - [ ] Deleting a category with contents asks for confirmation; Eliminar moves its groups/objects to the root (nothing changes in 3D) and removes the category; Cancelar changes nothing; undo restores the category with its contents.
  - [ ] While the modal or the dialog is open, editor shortcuts (Delete, Ctrl/⌘ + Z…) don't act on the scene.
  - [ ] `pnpm build:ts`, `pnpm lint` pass.

- **Notes**: No primitive was edited: the button uses the `PLUS` icon (no `FOLDER_PLUS`), and instead of adding `validate` to the `RenameInput` primitive the category rename uses a new `components/category-rename-input.tsx` (same behaviour as planned: Enter + invalid shows the error with `aria-invalid`/`role="alert"` and keeps the field, blur discards, Escape cancels, unchanged name closes). If the user prefers, `validate` can be moved into the shared `RenameInput`/icon catalog later. Error mapping lives in `hooks/use-category-name-validation.ts` (uses `CategoryNameError`). The delete dialog title is built as `¿Eliminar la categoría "<name>"?` by concatenation. Not tried in a browser by the developer.

### T6: Drag and drop into and out of categories, category reordering

- **Status**: done
- **Files**:
  - `src/features/editor-panel/hooks/use-sortable-list-item.ts` (edit: shared drag state with the dragged list id, optional drop-into behavior on the same element)
  - `src/features/editor-panel/hooks/use-list-drop-zone.ts` (create, if the root `<ul>` needs its own hook; may be the same hook as the drop-into option)
  - `src/features/editor-panel/components/scene-objects-list.tsx`, `category-list-item.tsx`, `group-list-item.tsx`, `object-list-item.tsx` (edit: list ids, handlers, drop highlight)
- **Depends on**: T3, T4
- **Steps**:
  1. List ids: categories `"categories"`; every group `"groups"`; every ungrouped object `"ungrouped-objects"` (root or category); objects of a group keep the group id. Sortable drops call `moveCategoryInList` / `moveGroupInList` / `moveObjectInList` (which now also move between containers, T3).
  2. Category row (`li`, header and children): sortable among categories, and drop-into for `"groups"`/`"ungrouped-objects"` drags that no child accepted → `moveItemToCategory({ itemId, itemKind, categoryId })`. Show a highlight (e.g. sky ring/background on the category header) while a drop-into is possible. Works on a collapsed category.
  3. Root `<ul>`: drop-into for `"groups"`/`"ungrouped-objects"` drags not handled by any item → `moveItemToCategory({ ..., categoryId: null })`, with a subtle highlight. The `<ul>` already fills the column (`flex-1`), so the empty space below the rows is a valid drop area even when every item is in a category.
  4. Keep the existing NOTE about bubbling and update the comments on `SceneObjectsList`/the hook to describe the new rules.
- **Acceptance criteria**:
  - [ ] Dragging a root group or root object onto a category row (expanded or collapsed) moves it into the category, at its end; the category highlights while hovered. One undo reverts it.
  - [ ] Dragging a group/object next to (before/after) a group/object of the same kind inside another category or at the root moves it there at that position (drop indicator shown).
  - [ ] Dragging an item from a category onto the empty area of the list (below the rows) or next to a root item makes it uncategorized.
  - [ ] An object inside a group can only be reordered within that group: dropping it on a category, the root or another container does nothing (no indicator, no change, no history entry).
  - [ ] Categories can be reordered by dragging one before/after another; dropping a category on groups/objects does nothing.
  - [ ] No drop changes anything in the 3D view; each successful drop is one undo step.
  - [ ] `pnpm build:ts`, `pnpm lint` pass.

- **Notes**: Shared drag state moved to `utils/list-drag-state.ts` (dragged item + the active drop target, so only the innermost target that accepted the drag shows its indicator/highlight). `use-list-drop-zone.ts` is the drop-into hook used by the root `<ul>` and, through the new `dropInto` option of `useSortableListItem`, by the category `li` (one `onDragOver` that sorts when the list matches and otherwise delegates to the drop zone). List ids and `moveDraggedItemToCategory` (uses `MoveItemToCategoryParams`) are in `utils/objects-list-ids.ts`. Drops call `listDragState.endDrag()` because an item moved to another container remounts and its `dragend` never reaches React. Dragging an item over its own category (or the root for a root item) highlights it and the drop is a no-op (no history entry). Not tried in a browser by the developer.

### T7: Documentation

- **Status**: done
- **Files**: `docs/specs/objects-list.md` (create), `docs/specs/editor-layout.md` (edit: the objects column item links to the new spec)
- **Depends on**: T1-T6
- **Steps**:
  1. Describe the data model (categories, `categoryId`, the grouped-object rule, empty categories), the scene file v3 and backward compatibility, the commands and query, the tree order, expand/collapse defaults and reveal-on-selection, create/rename/delete UX, the drag and drop rules (list ids and drop-into targets), and how copy/paste/duplicate/group/ungroup treat categories (including the `sourceSceneId` in the clipboard and the cross-project paste to the root).
  2. Update `editor-layout.md` where it describes `SceneObjectsList`.
- **Acceptance criteria**:
  - [ ] `docs/specs/objects-list.md` exists and matches the shipped behavior; `editor-layout.md` points to it.
  - [ ] `pnpm build:ts`, `pnpm lint`, `pnpm build` pass and `pnpm script:detect-dead-code` reports no new unused files/exports.

- **Notes**: `docs/specs/objects-list.md` created; `editor-layout.md` links it. knip: the T2 exports (`CategoryNameError`, `MoveItemToCategoryParams`, `getObjectCategoryId`) are now used and no new unused files/exports were added (`Selection` is now used too).

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors; the 10 warnings are pre-existing, none in changed files), build ✅, knip ✅ (same unused files/exports as `main`; unused exported types 20 → 19, no new entries)
- Criteria: T1 ✅ · T2 ✅ · T3 ✅ · T4 ✅ (code) 🖐 (manual: reveal + scroll, indentation) · T5 ✅ (code) 🖐 (manual: modal/inline error layout) · T6 ✅ (code) 🖐 (manual: native DnD feedback in Chrome/Firefox/Safari) · T7 ✅
- Reported deviations, all accepted: (1) no primitive edited (`CHEVRON_DOWN` rotated, `PLUS` icon, local `category-rename-input.tsx` with the planned validation behaviour) is required by the vendored-primitives rule and meets the criteria; (2) reveal during render via `revealedItemId` is the React "adjust state on change" pattern, the expanded rows are committed before the scroll effect on `selectedItemId` runs, and manual toggles never change `selectedItemId`, so they never scroll; (3) drops calling `listDragState.endDrag()` is needed because a row moved to another container remounts; dropping on the item's own container is a no-op without history entry, consistent with "every successful drop is one undo step"; (4) the ~22px offset of object rows next to group rows is cosmetic, still "indented" (manual check).
- Issues:
  1. **[minor]** `src/features/editor-panel/components/category-rename-input.tsx:40`: `useRef(false)` without a type argument; `react-guidelines` requires `useRef<boolean>(false)`.
- Out of scope (sent to backlog): double click on a category name toggles it twice before renaming (children flash); anonymous users get a new `sceneId` per visit to `/` while sharing one draft, so a copy before and a paste after counts as cross-project; delete dialog title built by concatenation.
