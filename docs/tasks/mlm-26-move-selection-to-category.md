# mlm-26: Move a multiple selection to a category by dragging it in the objects list

- **ID**: mlm-26
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request (extends mlm-22: `docs/tasks/mlm-22-objects-list-categories.md`, plan `docs/plans/mlm-22-objects-list-categories.md`, spec `docs/specs/objects-list.md`)
- **Size**: small
- **Ship**: branch + PR (on the existing mlm-22 branch, updating the open PR https://github.com/diegofrayo/melamina-3d/pull/6; don't create a new branch or PR, and don't ship on `main`)
- **Branch**: feat/mlm-22-objects-list-categories
- **Shipped**: https://github.com/diegofrayo/melamina-3d/pull/6 (commit 5ab18a6)
- **Started**: 2026-10-19 18:40
- **Finished**: 2026-10-19 18:45
- **Duration**: 5m

## Request

> i want to be able to select multiple objects from the editor panel and move to a category

User's decisions:

1. Mechanism: dragging any selected row onto a category moves the whole selection into it (no inspector dropdown). Dragging an unselected row keeps today's single-item behavior.
2. If a selected object belongs to a group, its whole group moves (grouped objects always follow their group's category).
3. Dropping the selection onto the root moves all the selected items out of their category.
4. No Shift+click range selection, only what was asked.
5. The whole multi-move is one undo step.

## Problem

Multiple selection in the panel already exists (Ctrl/Cmd + click: `src/features/editor-panel/components/object-list-item.tsx:56-58`, `group-list-item.tsx:70-78`), but drag and drop only ever moves the one row being dragged:

- `listDragState` holds a single `DraggedListItem { id, listId }` (`src/features/editor-panel/utils/list-drag-state.ts:4-9`, `:18`), set in `useSortableListItem.handleDragStart` (`hooks/use-sortable-list-item.ts:67-76`).
- Drops into a category (`components/category-list-item.tsx:102-104`) or the root (`components/scene-objects-list.tsx:88-90`) call `moveDraggedItemToCategory` (`utils/objects-list-ids.ts:24-33`), which calls `editorCommands.moveItemToCategory` for that single item (`src/features/editor-3d/api/category-commands.ts:80-107`).
- A grouped object row uses its group id as `listId` (`group-list-item.tsx:152`), so it's never accepted by a category or the root.

So moving 10 objects to a category takes 10 drags and 10 undo steps.

## Proposed approach

Terms used below:

- **Selection items**: the selection resolved to what can be put in a category: each selected ungrouped object, plus the group of each selected grouped object, deduplicated (a group appears once however many of its objects are selected). The selection is still only `selectedObjectIds`; groups are derived from it.
- **A row is part of the selection** when it's an object row whose object is selected, or a group row with at least one selected object (consistent with decision 2; note that in a "multiple" selection the group row itself isn't highlighted today, only its object rows).
- **Selection drag**: a drag started on a row that is part of the selection while the selection resolves to **2 or more** selection items. Every other drag (unselected row, or a selection that resolves to a single item, e.g. one whole group, one object, or several objects of the same group) is today's single-item drag, unchanged.

Steps:

1. **Editor API** (`src/features/editor-3d/api/`):
   - A pure helper (in `category-utils.ts`, exported from the feature's `index.ts` like `getObjectCategoryId`) that resolves the selection items from `{ groups, objects, selectedObjectIds }`, returning the group ids and the ungrouped object ids, in their array order (named `<Fn>Params`/`<Fn>Return` types).
   - A new command in `category-commands.ts`, `moveSelectionToCategory(categoryId: string | null): void`: reads the selection from the store, resolves the selection items, and for each one not already in `categoryId` sets the category and moves it to the end of its array (reuse `moveToCategory`, keeping the items' current relative order). Items already in the target category keep their position. It calls `recordChange()` once and sets `groups` and `objects` in a single `setState`, so it's one undo step. It does nothing (no history entry) when `categoryId` isn't `null` and doesn't exist, when the selection is empty, or when every selection item is already in `categoryId`. The selection is not changed.
2. **Drag state** (`utils/list-drag-state.ts`): `DraggedListItem` gets a flag for selection drags (e.g. `isSelectionDrag: boolean`). `useSortableListItem.handleDragStart` sets it using the helper from step 1 (the rows need to know whether they're part of the selection: pass it as a param of `useSortableListItem`, computed by `ObjectListItem` from `isSelected`/its object and by `GroupListItem` from `selectedObjectIds`; note that a grouped `ObjectListItem` receives `isSelected={false}` while its group is the whole selection, so compute "part of the selection" from `selectedObjectIds`, not from the highlight prop).
3. **Drop targets**:
   - `useSortableListItem.canDrop()` returns `false` for a selection drag, so no row shows a before/after `DropIndicator` and the drag bubbles to the enclosing container, as unaccepted drags already do (grouped object row → group → category `li` or root `<ul>`).
   - `useListDropZone` accepts a selection drag whatever its `listId` (category rows via `dropInto`, and the root zone), and the drop calls `editorCommands.moveSelectionToCategory(categoryId)` (`null` for the root) instead of `moveItemToCategory`. Put the branching in `moveDraggedItemToCategory` (`utils/objects-list-ids.ts`) so both call sites stay as they are.
   - Category rows themselves stay non-selectable and their drags (reordering categories) are unchanged.
4. **Docs**: update `docs/specs/objects-list.md` (Commands: `moveSelectionToCategory`; Drag and drop: selection drags, the "drop on a row" rule below; Extending).

**Rule for dropping a selection drag onto a row** (instead of onto a category row or the empty root area): a selection drag never reorders. Dropping it on any row moves the selection into that row's container: the category the row is in (for a grouped object row, its group's category; for a category's own row, that category), or the root for a root row. The container shows the "drop into" highlight (category row ring or root list background) while hovering, never a before/after line. Moved items go to the end of the destination, in their current relative order.

Rejected:

- Reordering a multi-selection at the drop position: groups and objects live in separate arrays with separate reorder rules, so a mixed selection has no single meaningful "position"; and the user only asked to move to a category.
- Moving only the dragged row when dropped on a row (today's reorder): the user decided that dragging a selected row moves the whole selection.
- Calling `moveItemToCategory` once per item: one undo step per item, against decision 5.
- An inspector dropdown: rejected by the user (decision 1).

## Acceptance criteria

- [x] With 2+ ungrouped objects selected (Ctrl/Cmd + click) at the root, dragging any of the selected rows onto a category row (expanded or collapsed) moves all of them into that category, at its end, in their previous relative order. The 3D view doesn't change and the selection stays the same.
- [x] Mixed selection across containers: selecting a group G1 in category A (Ctrl/Cmd + click its row), an ungrouped object O1 at the root, an ungrouped object O2 in category B and one object of a group G2 at the root, then dragging any of those rows onto category C, leaves G1, G2, O1 and O2 in C. G2's objects are all in C (none stays behind), and no grouped object gets a category of its own (inspect the exported JSON: every grouped object has `"categoryId": null`).
- [x] Group dedupe: selecting 2 or more objects of the same group G plus another item, and dropping the selection onto a category, moves G once; G appears once in the category with all its objects, and the exported JSON has no duplicated groups or objects.
- [x] Dragging a selected grouped object row (part of a selection that resolves to 2+ items) is accepted by categories and the root, and moves the whole selection; it isn't reordered inside its group.
- [x] Dropping a selection drag onto the empty area of the list (the root) moves every selected item out of its category; items already at the root keep their position.
- [x] Dropping a selection drag onto a row (a group or object row inside a category, or a root row) shows no before/after drop line; the row's container is highlighted instead, and the drop moves the whole selection into that container (the row's category, or the root). Nothing is reordered: items already in that container keep their position, the others are appended at its end.
- [x] The whole move is one undo step: Ctrl/Cmd + Z after a multi-move puts every item back in its previous category and position at once, and redo re-applies it at once.
- [x] No-op drops add no undo entry: dropping a selection onto the category (or the root) where every selection item already is changes nothing, and the next Ctrl/Cmd + Z undoes the change made before the drop.
- [x] Single-item drags are unchanged: dragging an unselected row (even while other rows are selected), or a row of a selection that resolves to one item (a single object, one whole group, or several objects of the same group), behaves exactly as before (reorder with the drop line, into a category, to the root, grouped objects only within their group), and doesn't move the selection.
- [x] Reordering categories by dragging them still works while there is a multiple selection.
- [x] A category change from a multi-move marks a cloud project as having unsaved changes and survives a reload (local draft).
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass; `pnpm script:detect-dead-code` reports no new unused files/exports.
- [x] `docs/specs/objects-list.md` documents `moveSelectionToCategory`, selection drags and the drop-on-a-row rule.

## Open questions

Resolved: the user confirmed all three as written (2026-10-19).

1. **Resolved (confirmed)**: **Group row counts as selected when any of its objects is selected**, even though in a "multiple" selection the group row isn't highlighted today (only its object rows are). Alternative: only a group row whose objects are all selected counts.
2. **Resolved (confirmed)**: **Selection drag needs 2+ resolved items.** A selection that resolves to one item (e.g. two objects of the same group) keeps today's single-item behavior, so a grouped object in that case still only reorders inside its group.
3. **Resolved (confirmed)**: **No visual for "dragging N items"**: the drag image stays the dragged row and only that row is dimmed. A count badge or dimming every selected row is out of scope unless the user wants it.

## Notes

- `useListDropZone` got an explicit `acceptsSelectionDrags` param (root zone and category rows pass `true`) so the inner drop zone that every group/object row creates through `useSortableListItem` doesn't swallow selection drags; it lets them bubble to the category or root.
- "Part of the selection" for object rows comes from `useSelectedObjectIds()` inside `ObjectListItem`, not from its `isSelected` prop.
- The selection-drag behavior was verified by reading the code and the checks (`build:ts`, `lint`, `build`, knip with no new findings); the drag and drop wasn't exercised in a browser.
- Also includes the mlm-22 QA fix: `useRef<boolean>(false)` in `category-rename-input.tsx`.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors; 10 pre-existing warnings, none in changed files), build ✅, knip: same findings as d4527ec (only a line shift of `AxisAlignedBox` in `src/features/editor-3d/index.ts`)
- Criteria: AC1 ✅ (3D/drag feel 🖐) · AC2 ✅ · AC3 ✅ · AC4 ✅ · AC5 ✅ · AC6 ✅ (highlight 🖐) · AC7 ✅ · AC8 ✅ · AC9 ✅ · AC10 ✅ · AC11 ✅ · AC12 ✅ · AC13 ✅. Verified by code reading: `getSelectionItems` dedupes groups and keeps array order; `moveSelectionToCategory` validates the category, reuses `moveToCategory` (no-op for items already there), one `recordChange()` + one `setState`, returns early when both arrays are unchanged; `canDrop()` rejects selection drags so rows never show a `DropIndicator` and the drag bubbles to the category `li` (`dropInto` → `acceptsSelectionDrags: true`) or the root `<ul>`; inner group/object rows create zones with `acceptsSelectionDrags: false`, so they don't swallow it; category rows never pass `isPartOfSelection`. Non-selection drags follow exactly the mlm-22 logic. Autosave/cloud dirty state go through `subscribeToScene`, which covers `groups`/`objects`.
- Deviations: `acceptsSelectionDrags` on `useListDropZone` is needed (otherwise every row's inner zone would accept or reject identically) and is documented in the spec: accepted. `ObjectListItem` reading `useSelectedObjectIds()` is needed because grouped rows get `isSelected={false}` when their group is selected: accepted. mlm-22 QA fix `useRef<boolean>(false)` in `category-rename-input.tsx:40` confirmed.
- Issues: none.
- Manual checks: real browser drag and drop (TC-objects-list-13 to 18 in `docs/qa/objects-list.md`).
- Out of scope (sent to backlog): `src/features/editor-panel/hooks/use-sortable-list-item.ts:93` comment line overflows the 100-column wrap of the surrounding comment block (cosmetic).

