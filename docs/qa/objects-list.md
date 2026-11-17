# Objects list: categories and collapsible groups

Manual test cases for the folder tree of the "Objetos" column (mlm-22). Spec: `docs/specs/objects-list.md`.

Common setup ("base scene"): a new project with four wood sheets A, B, C, D; C and D grouped (Ctrl/⌘ + G) and the group renamed "Mueble 1"; one more group made of two shapes E, F, renamed "Mueble 2" (new groups are all named "Mueble" since MLM-82).

## TC-objects-list-01: Old scenes load without categories
- **Preconditions**: a scene file exported before mlm-22 (`"version": 2`, no `categories`), a local draft saved before mlm-22, and (signed in) a cloud project saved before mlm-22.
- **Steps**:
  1. Import the v2 file.
  2. Reload a project whose draft is from before mlm-22.
  3. Open the old cloud project.
  4. Export the scene file.
- **Expected**: Steps 1-3: every object and group is listed at the root, in the same order as before, no folder rows; the cloud project shows no unsaved changes right after opening. Step 4: the file has `"version": 3`, `"categories": []`, and every group and object has `"categoryId": null`.
- **Automation notes**: unit-test `parseSceneDocument` with v1/v2 payloads and with `categories` missing; jsdom test of the list with a draft fixture in local storage; mock the `/projects/<id>/scene` response without `categories`.

## TC-objects-list-02: Hand-edited v3 file keeps valid references only
- **Preconditions**: a v3 file with category `{ id: "k1", name: "Cocina" }`, a group referencing `k1`, an ungrouped object referencing `k1`, an ungrouped object referencing `"missing"`, and a grouped object with `"categoryId": "k1"`.
- **Steps**:
  1. Import the file and expand "Cocina".
- **Expected**: "Cocina" contains the group (with all its objects, including the one that had its own `categoryId`) and the first ungrouped object; the object referencing `"missing"` is at the root.
- **Automation notes**: unit-test `parseSceneDocument` invariants (dangling id → `null`, grouped object → `null`, first category wins on a repeated id).

## TC-objects-list-03: Create a category
- **Preconditions**: base scene, no categories.
- **Steps**:
  1. Click "Nueva categoría" in the "Objetos" header.
  2. Click "Crear" with the name empty, then type only spaces and press Enter.
  3. Type "  Cocina " and press Enter.
  4. Open the modal again, type "cocina" and click "Crear".
  5. Press Escape; reopen the modal.
  6. Undo, then redo.
  7. Start a new empty scene and check the header.
- **Expected**: Step 2: "Escribe un nombre" under the input, modal stays open, nothing created. Step 3: modal closes, a collapsed folder "Cocina" appears at the top of the list. Step 4: "Ya existe una categoría con ese nombre", nothing created. Step 5: the modal closes; reopening shows an empty input with no error. Step 6: undo removes "Cocina", redo brings it back. Step 7: the button is visible with no objects; the scene has no categories.
- **Automation notes**: jsdom: query the button by name, the dialog by role, assert `role="alert"` text; spy `editorCommands.createCategory`; assert the history (`useCanUndo`).

## TC-objects-list-04: Tree order and collapse defaults
- **Preconditions**: base scene; categories "Cocina" and "Baño" created in that order; "Mueble 1" and A dragged into "Cocina".
- **Steps**:
  1. Look at the list.
  2. Expand "Cocina" with its chevron, then click the "Cocina" name.
  3. Collapse "Mueble 2" with its chevron; click the "Mueble 2" name.
  4. Expand "Baño".
  5. Reload the page.
- **Expected**: Step 1: "Cocina", "Baño" (both collapsed, folder icons), then "Mueble 2" (expanded, its objects indented), then B. Step 2: the chevron shows "Cocina" with "Mueble 1" (expanded) then A, indented; clicking the name collapses it again. Step 3: the objects of "Mueble 2" hide; clicking the name selects the group (3D selection box) and the group stays collapsed. Step 4: "Baño" shows the empty hint "Categoría vacía. Arrastra aquí muebles u objetos.". Step 5: categories collapsed, groups expanded again. No step adds an undo entry.
- **Automation notes**: jsdom: assert `aria-expanded` and the accessible names "Expandir …"/"Contraer …"; assert row order by `data-list-item-id`.

## TC-objects-list-05: Reveal and scroll on selection from the 3D view
- **Preconditions**: a long scene (30+ root objects so the list scrolls), category "Cocina" (collapsed) containing "Mueble 1" (collapsed by hand after expanding "Cocina", then "Cocina" collapsed), the list scrolled to the bottom.
- **Steps**:
  1. Click C in the 3D view (selects the whole group).
  2. Collapse "Cocina" by hand, click empty space, then double-click C in the 3D view (selects only C).
  3. Collapse "Cocina" by hand again while C is still selected.
- **Expected**: Step 1: "Cocina" expands and the list scrolls to the "Mueble 1" row (highlighted). Step 2: "Cocina" and "Mueble 1" expand and the list scrolls to the C row. Step 3: the category collapses and stays collapsed, the list doesn't scroll.
- **Automation notes**: Playwright (WebGL click). Alternatively jsdom: call `editorCommands.selectObject`/`selectGroup` and assert the rows exist and `scrollIntoViewWithin` was called with them.

## TC-objects-list-06: Rename a category
- **Preconditions**: categories "Cocina" and "Baño".
- **Steps**:
  1. Double-click "Cocina".
  2. Clear the field and press Enter.
  3. Type "baño" and press Enter.
  4. Click outside the field.
  5. Double-click "Cocina", type "Cocina 2", press Enter; double-click again, type "Cocina 3", press Enter (within a second).
  6. Undo once.
  7. Double-click "Baño", type "X", press Escape.
  8. Rename a group and an object by double-click with an empty name.
- **Expected**: Step 1: inline input with the name selected. Step 2: "Escribe un nombre", red border, input stays. Step 3: "Ya existe una categoría con ese nombre", input stays. Step 4: input closes, name is still "Cocina". Step 5: the name is "Cocina 3". Step 6: back to "Cocina" (one coalesced step). Step 7: name stays "Baño". Step 8: empty names are ignored as before, no error shown.
- **Automation notes**: jsdom: `userEvent.dblClick`, assert `aria-invalid` and `role="alert"`; spy `editorCommands.renameCategory`.

## TC-objects-list-07: Delete a category
- **Preconditions**: "Cocina" containing "Mueble 1" and A; root has B.
- **Steps**:
  1. Click the trash button "Eliminar categoría Cocina", then "Cancelar".
  2. Click it again, then "Eliminar".
  3. Undo.
  4. With the dialog open, press Delete and Ctrl/⌘ + Z.
- **Expected**: Step 1: dialog `¿Eliminar la categoría "Cocina"?` with the "contents move to the root" text; cancel changes nothing. Step 2: the folder disappears; "Mueble 1" then A appear at the root (groups before objects); nothing moves in 3D. Step 3: "Cocina" is back with both items. Step 4: the scene is unchanged.
- **Automation notes**: jsdom: role `alertdialog`; spy `editorCommands.deleteCategory`; assert the root rows.

## TC-objects-list-08: Drag into and out of categories
- **Preconditions**: base scene, empty category "Cocina" (collapsed) and "Baño" (expanded) containing E/F's group "Mueble 2".
- **Steps**:
  1. Drag B by its handle onto the "Cocina" header row and drop.
  2. Drag "Mueble 1" onto the "Cocina" row and drop; expand "Cocina".
  3. Drag A to the lower half of B (inside "Cocina") and drop.
  4. Drag "Mueble 2" from "Baño" to the empty area below the last row and drop.
  5. Drag B from "Cocina" onto the upper half of a root object row and drop.
  6. Drag "Mueble 1" over its own "Cocina" header and drop.
  7. Undo four times.
- **Expected**: Step 1: "Cocina" highlights (sky ring) while hovered; B moves into it (still collapsed). Step 2: "Mueble 1" goes into "Cocina", shown before B. Step 3: drop indicator under B; A lands after B in "Cocina". Step 4: the list highlights; "Mueble 2" goes to the root (last of the root groups); "Baño" shows the empty hint. Step 5: indicator above the row; B is at the root at that position. Step 6: no change, no undo entry. Step 7: each undo reverts exactly one drop. Nothing moves in the 3D view at any step.
- **Automation notes**: Playwright `dragTo` with native HTML DnD (or `fireEvent.dragStart/dragOver/drop` in jsdom); spy `editorCommands.moveItemToCategory`/`moveObjectInList`/`moveGroupInList`.

## TC-objects-list-09: Grouped objects and categories can't be dropped where they don't belong
- **Preconditions**: "Cocina" contains "Mueble 1"; categories "Cocina" and "Baño"; "Mueble 2" at the root.
- **Steps**:
  1. Drag C (inside "Mueble 1") onto "Baño", onto the empty list area and next to B.
  2. Drag C below D and drop.
  3. Drag "Baño" onto the upper half of "Cocina" and drop.
  4. Drag "Cocina" over "Mueble 2" and B and drop.
- **Expected**: Step 1: no indicator or highlight, drop does nothing, no undo entry. Step 2: C moves after D within "Mueble 1". Step 3: "Baño" is now first. Step 4: no indicator, nothing changes.
- **Automation notes**: same as TC-objects-list-08; assert no history entry with `useCanUndo` before/after.

## TC-objects-list-10: Duplicate, copy/paste and grouping keep categories
- **Preconditions**: "Cocina" contains "Mueble 1" (C, D) and A; "Baño" contains B.
- **Steps**:
  1. Select "Mueble 1" and press Ctrl/⌘ + D.
  2. Double-click C in 3D (only C) and press Ctrl/⌘ + D.
  3. Select A, Ctrl/⌘ + C, Ctrl/⌘ + V.
  4. Reload the page and press Ctrl/⌘ + V; open the same project in a second tab and paste there.
  5. Delete "Cocina", then paste again.
  6. Undo the paste and the deletion, select A and the copy of A from step 3 (both in "Cocina"), Ctrl/⌘ + G; undo, then group A with B.
  7. Ungroup a group that is in "Cocina".
- **Expected**: Steps 1-4: every copy appears in "Cocina" (the copy of C as an ungrouped object in "Cocina"). Step 5: the paste goes to the root. Step 6: the first group is created in "Cocina"; grouping A (Cocina) with B (Baño) creates the group at the root. Step 7: its objects stay in "Cocina" as ungrouped objects. Each step is one undo step.
- **Automation notes**: unit-test `createObjectCopies`/`getCopySources` and `groupObjects`/`ungroupObjects`; mock `navigator.clipboard.readText` for paste.

## TC-objects-list-11: Paste from another project goes to the root
- **Preconditions**: project P1 with "Cocina" containing "Mueble 1" and A; project P2 created by importing P1's exported file (same category id and name).
- **Steps**:
  1. In P1 select "Mueble 1" and A, Ctrl/⌘ + C.
  2. Navigate (same tab) to P2 and paste.
  3. Open P2 in another tab and paste.
  4. Paste into P2 a clipboard text copied before mlm-22 (no `sourceSceneId`).
  5. Inspect the clipboard text.
- **Expected**: Steps 2-4: every copy is at the root of P2; no category is created. Step 5: a valid scene file (`"app": "melaminapp"`, `"version": 3`) with an extra top-level `"sourceSceneId"` equal to P1's project id.
- **Automation notes**: unit-test `pasteObjects` with `setSceneId` set to different ids; parse the text with `parseSceneFile`.

## TC-objects-list-12: Persistence and unsaved changes
- **Preconditions**: signed in, a saved cloud project with no unsaved changes.
- **Steps**:
  1. Create "Cocina" and drag A into it.
  2. Reload the page.
  3. Save to the cloud, open another project, reopen this one (discard the local draft if asked, or clear it).
  4. Export the file and import it into a new project.
- **Expected**: Step 1: the project shows unsaved changes. Steps 2-4: "Cocina" with A is there each time; after step 3 there are no unsaved changes.
- **Automation notes**: mock the Next.js API routes (`PUT/GET /projects/<id>/scene`); assert the PUT body includes `categories` and `categoryId`; assert the local storage draft has `version: 3`.

## TC-objects-list-13: Drag a multiple selection of root objects into a category (mlm-26)
- **Preconditions**: base scene; empty categories "Cocina" (collapsed) and "Baño" (expanded); A, B at the root.
- **Steps**:
  1. Click A, then Ctrl/⌘ + click B in the list.
  2. Drag B by its handle over A's row, then onto the "Cocina" header row, and drop.
  3. Expand "Cocina"; check the 3D view and the selection.
  4. Undo, then redo.
- **Expected**: Step 2: no before/after drop line over A (the root list background highlights instead); "Cocina" shows the sky ring while hovered; on drop A and B are both in "Cocina", A before B. Step 3: A and B are still selected; nothing moved in the 3D view. Step 4: one undo puts A and B back at the root in their previous positions at once; one redo moves both back into "Cocina".
- **Automation notes**: jsdom `fireEvent.dragStart/dragOver/drop` on the drag handle and the category `li`; spy `editorCommands.moveSelectionToCategory` (called once with the category id, `moveItemToCategory` not called); assert `editorQueries.getSceneDocument()` order and `getSelectedObjectIds()` unchanged; assert one history entry.

## TC-objects-list-14: Mixed selection across containers, with group dedupe (mlm-26)
- **Preconditions**: base scene plus an ungrouped wood sheet G; categories "A-cat", "B-cat", "C-cat"; "Mueble 1" (C, D) in "A-cat"; G in "B-cat"; A at the root; "Mueble 2" (E, F) at the root; all categories and groups expanded.
- **Steps**:
  1. Click the "Mueble 1" group row, then Ctrl/⌘ + click A, G, E and F.
  2. Drag E (a grouped object row) onto the "C-cat" header and drop.
  3. Export the scene JSON.
- **Expected**: Step 2: E isn't reordered inside "Mueble 2"; "C-cat" highlights while hovered. After the drop "C-cat" contains "Mueble 1" (with C, D), "Mueble 2" (with E, F, shown once) and the objects A and G; "A-cat" and "B-cat" show the empty hint. Step 3: every grouped object has `"categoryId": null`; "Mueble 1" and "Mueble 2" have the "C-cat" id; A and G have the "C-cat" id; no group or object appears twice.
- **Automation notes**: unit-test `getSelectionItems` (dedupe, array order, ungrouped vs grouped) and `moveSelectionToCategory` against store fixtures; assert the exported JSON shape.

## TC-objects-list-15: Selection drag dropped on a row or the root never reorders (mlm-26)
- **Preconditions**: base scene; category "Cocina" (expanded) containing B and "Mueble 2"; A and "Mueble 1" at the root.
- **Steps**:
  1. Select A, then Ctrl/⌘ + click C (inside "Mueble 1"); drag A over B's row and over E's row inside "Cocina", and drop on E.
  2. Undo. Select B, then Ctrl/⌘ + click A; drag B onto the upper half of the "Mueble 1" root row and drop.
  3. Undo. Select B, then Ctrl/⌘ + click E; drag E to the empty area below the last row and drop.
- **Expected**: No step shows a before/after drop line. Step 1: "Cocina" highlights while hovering its rows; A and "Mueble 1" are appended at the end of "Cocina" (A after B, "Mueble 1" after "Mueble 2"); B and "Mueble 2" keep their positions. Step 2: the root list highlights; B goes to the end of the root objects; A stays where it was. Step 3: B and "Mueble 2" are moved to the end of the root (B after A, "Mueble 2" after "Mueble 1"); "Cocina" shows the empty hint.
- **Automation notes**: jsdom DnD on object/group `li` elements; assert no `DropIndicator` is rendered during `dragOver`; assert final array order of `groups` and `objects`.

## TC-objects-list-16: No-op selection drop adds no undo entry (mlm-26)
- **Preconditions**: base scene; category "Cocina" containing A and B.
- **Steps**:
  1. Rename C to "C2" (one undoable change).
  2. Select A, Ctrl/⌘ + click B; drag A onto the "Cocina" header and drop.
  3. Drag A onto B's row and drop.
  4. Press Ctrl/⌘ + Z once.
- **Expected**: Steps 2-3: nothing changes (A, B keep their order). Step 4: the rename of C is undone (C is named "C" again); A and B are still in "Cocina".
- **Automation notes**: assert the history length / `useCanUndo` before and after the drop; `moveSelectionToCategory` returns without calling `recordChange`.

## TC-objects-list-17: Single-item drags still work with a selection active (mlm-26 regression)
- **Preconditions**: base scene; category "Cocina" (expanded) with "Mueble 1"; A, B at the root; "Mueble 2" at the root.
- **Steps**:
  1. Select A, Ctrl/⌘ + click B. Drag "Mueble 2" (not selected) onto "Cocina" and drop.
  2. Select only C (click it). Drag C below D and drop; then drag C onto the empty area and onto "Cocina".
  3. Click the "Mueble 1" group row (whole group selected). Ctrl/⌘ + click nothing else. Drag D above C and drop.
  4. Select C, Ctrl/⌘ + click D (two objects of the same group). Drag D above C and drop.
  5. Select A, Ctrl/⌘ + click B. Create a category "Baño"; drag "Baño" above "Cocina" and drop.
- **Expected**: Step 1: only "Mueble 2" moves into "Cocina"; A and B stay at the root and stay selected. Step 2: C reorders after D with a drop line; dropping C on the root or a category does nothing (no highlight, no undo entry). Step 3: D reorders above C with a drop line. Step 4: same as step 3 (the selection resolves to one item, so it's a normal drag). Step 5: the categories reorder with a drop line; the selection doesn't move.
- **Automation notes**: spy `moveSelectionToCategory` (never called); spy `moveGroupInList`/`moveObjectInList`/`moveCategoryInList`/`moveItemToCategory`; assert `listDragState` `isSelectionDrag` is `false` on drag start.

## TC-objects-list-18: Multi-move persists and marks unsaved changes (mlm-26)
- **Preconditions**: signed in, a saved cloud project with no unsaved changes; category "Cocina"; A, B at the root.
- **Steps**:
  1. Select A, Ctrl/⌘ + click B; drag them onto "Cocina".
  2. Reload the page.
- **Expected**: Step 1: the project shows unsaved changes. Step 2: A and B are in "Cocina" (local draft).
- **Automation notes**: same mocks as TC-objects-list-12; assert the local storage draft contains `categoryId` for A and B.

## TC-objects-list-19: Double-clicking a category name renames it without flashing its contents (MLM-23)
Regression: a double click used to toggle the category twice (open, close) before the rename input appeared.
- **Preconditions**: 2048x1144 viewport, base scene; a category "Cocina" with "Mueble 1" and A moved into it, collapsed.
- **Steps**:
  1. Double-click the name "Cocina". Press Esc.
  2. Expand "Cocina" with its chevron, then double-click its name. Press Esc.
  3. Single-click the name "Cocina" twice, slowly (about a second apart).
  4. Click the chevron of "Cocina" twice.
  5. Hover the name "Cocina".
- **Expected**: 1: the rename input appears and the contents never show at any point; after Esc the category is still collapsed. 2: the rename input appears, the contents stay visible the whole time, no flicker; after Esc it's still expanded. 3: each click toggles the category after a barely noticeable delay (it opens, then closes). 4: each chevron click toggles at once. 5: the tooltip reads "Clic para abrir o cerrar, doble clic para renombrar".
- **Automation notes**: with fake timers, `dblclick` the name button (`click`, `click`, `dblclick`) and assert `onToggle` was never called and the rename input is shown; a single `click` calls `onToggle` only after advancing 250 ms; the chevron calls it synchronously. Unmounting with a pending toggle doesn't call it.

## TC-objects-list-20: Signed-out paste keeps categories across new project URLs (MLM-24)
Regression: signed-out users got a new project id on every visit to `/`, so a copy pasted after it went to the root although the category was in the (shared) draft.
- **Preconditions**: 2048x1144 viewport, signed out, base scene; a category "Cocina" with "Mueble 1" and A moved into it.
- **Steps**:
  1. Select A, Ctrl/⌘ + C, Ctrl/⌘ + V.
  2. Select "Mueble 1", Ctrl/⌘ + C. Go to `/` (the URL changes to a new `/project/<id>`, same scene restored), then Ctrl/⌘ + V.
  3. Reload the page and Ctrl/⌘ + V again.
  4. Delete "Cocina", then paste again.
  5. Sign in, open a project P1 that has a category with an object, copy that object, open another project P2 and paste; then go back to P1, reload it and paste.
- **Expected**: 1-3: every copy is in "Cocina". 4: the paste goes to the root. 5: in P2 the copy is at the root; in P1 it's in the category. Copies made while signed out and pasted after signing in go to the root (accepted).
- **Automation notes**: render the editor page signed out with two different `projectId`s over the same anonymous draft and assert the store's `sceneId` is `"anonymous"` both times; signed in, assert it equals `projectId`.

## TC-objects-list-21: Copy/paste keeps the original names (MLM-58)
- **Preconditions**: 2048x1144 viewport, base scene; A renamed to "Lateral"; "Mueble 1" renamed to "Cajonera"; for step 4, signed in with a second project P2.
- **Steps**:
  1. Select "Lateral", Ctrl/⌘ + C, then Ctrl/⌘ + V twice.
  2. Select the "Cajonera" group, Ctrl/⌘ + C, Ctrl/⌘ + V.
  3. Select B and "Mueble 2" (Ctrl/⌘ + click in the list), Ctrl/⌘ + C, Ctrl/⌘ + V.
  4. Copy "Lateral", open P2 and paste.
  5. Back in the first project, press Ctrl/⌘ + Z.
- **Expected**: Step 1: three "Lateral" rows (no "Lateral 2"/"Lateral 3"), the copies placed next to each other. Step 2: a second "Cajonera" group whose objects are named exactly "C" and "D" like the originals. Step 3: a second "B" and a second "Mueble 2" with "E" and "F" unchanged. Step 4: the copy in P2 is called "Lateral". Step 5: the last paste is undone in one step. Renaming a copy only changes that copy.
- **Automation notes**: call `pasteObjects(text)` with clipboard text of named objects and groups; assert the new objects and groups have the same `name`s as the text and new ids.

## TC-objects-list-22: New groups are named after their category, or "Mueble" (MLM-82)
- **Preconditions**: 2048x1144 viewport, a new project with seven wood sheets A–G; category "Cocina" containing A, B, C and G; category "Baño" containing D; E and F at the root.
- **Steps**:
  1. Select A and B (Ctrl/⌘ + click in the list) and press Ctrl/⌘ + G.
  2. Select C and G and press Ctrl/⌘ + G.
  3. Undo. Select C and A (A is in the "Cocina" group from step 1) and press Ctrl/⌘ + G.
  4. Undo. Select C and D (different categories) and group them with "Agrupar" in the right-click menu.
  5. Undo. Select E and F (no category) and press Ctrl/⌘ + G.
  6. Undo. Select C (in "Cocina") and E (root) and press Ctrl/⌘ + G.
  7. Undo. Rename the "Cocina" category to "Cocina alta", then select C and G and press Ctrl/⌘ + G.
- **Expected**: Step 1: a group named "Cocina" appears inside the "Cocina" category with A and B. Step 2: a second group, also named exactly "Cocina" (no number), inside "Cocina". Step 3: a group "Cocina" inside "Cocina" with C and A (A counts by its group's category); B stays alone in the first group. Step 4: a group "Mueble" at the root with C and D. Step 5: a group "Mueble" at the root (not "Mueble 1"). Step 6: a group "Mueble" at the root. Step 7: the new group is named "Cocina alta". Each grouping is undone in one step.
- **Automation notes**: call `editorCommands.groupObjects(ids)` and assert the new group's `name` equals the shared category's `name` (or "Mueble") and its `categoryId` is that category's id (or `null`).
