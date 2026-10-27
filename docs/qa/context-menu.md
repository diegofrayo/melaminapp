# Right-click menu

Manual test cases for the right-click menu of the 3D view (task `mlm-09`): a right click without dragging opens a menu with the selection actions (when something is selected), a divider, and the "Insertar aquí" section. Code: `src/features/editor-3d/interactions/insert-menu/` (`use-insert-menu-trigger.ts`, `insert-menu.tsx`, `selection-menu-items.tsx`, `insert-menu.content.ts`), `src/components/primitive/dropdown/dropdown.tsx` (`Dropdown.Separator`). Spec: `docs/specs/editor-interactions.md` ("Right-click menu").

Unless a case says otherwise, the preconditions are: signed out, new project, three wood sheets added from the object library and placed apart (A, B and C), moving mode and box selection off. "Right click" means pressing and releasing the right button without moving the pointer.

## TC-context-menu-01: Nothing selected, the menu is unchanged
- **Preconditions**: nothing selected (click on empty floor first).
- **Steps**:
  1. Right click on the floor.
- **Expected**: The menu opens at the pointer with only the "Insertar aquí" title and one item per object type. No selection items and no divider.
- **Automation notes**: open the menu by setting `insertMenu` in the interaction store (or firing `pointerdown`/`pointerup` with `button: 2` on the canvas container). Assert no `role="separator"` and no "Agrupar"/"Ocultar"/"Duplicar"/"Eliminar" menu items; the first visible text is "Insertar aquí".

## TC-context-menu-02: Single object, item set and order
- **Preconditions**: A selected.
- **Steps**:
  1. Right click on the floor.
- **Expected**: From top to bottom: "Ocultar" (eye-off icon), "Duplicar" (copy icon), "Eliminar" (trash icon, red text), a horizontal divider, then "Insertar aquí" and the object types. No "Agrupar" or "Desagrupar".
- **Automation notes**: `getAllByRole("menuitem")` names start with `["Ocultar", "Duplicar", "Eliminar"]`; one `role="separator"` between "Eliminar" and the "Insertar aquí" text.

## TC-context-menu-03: Multiple selection shows Agrupar
- **Preconditions**: A and B selected (Shift/Ctrl click).
- **Steps**:
  1. Right click on C (not selected).
  2. Click "Agrupar".
  3. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: items are "Agrupar", "Ocultar", "Duplicar", "Eliminar", divider, insert section; no "Desagrupar". The selection is still A and B (the right click didn't select C). Step 2: the menu closes, A and B become a new group "Mueble 1" in the objects list. Step 3: the group is gone in one step, A and B are loose again.
- **Automation notes**: assert menu item names; click "Agrupar" and assert `editorQueries` returns one group containing A and B and the menu is unmounted; trigger undo and assert zero groups.

## TC-context-menu-04: Whole group shows Desagrupar
- **Preconditions**: A and B grouped (Ctrl+G); click A once so the whole group is selected.
- **Steps**:
  1. Right click on the sky (above the horizon).
  2. Click "Desagrupar".
  3. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: items are "Desagrupar", "Ocultar", "Duplicar", "Eliminar", divider, insert section; no "Agrupar". Step 2: the menu closes, the group is removed, A and B stay in the scene as loose objects. Step 3: the group is back.
- **Automation notes**: assert no group after the click, both objects still exist with `groupId === null`; undo restores the group.

## TC-context-menu-05: Multiple selection including a group shows only Agrupar
- **Preconditions**: A and B grouped. Select the group and Shift/Ctrl click C.
- **Steps**:
  1. Right click on the floor.
  2. Close the menu (Esc). Double click A to select only A inside the group, then Shift/Ctrl click C.
  3. Right click on the floor.
- **Expected**: Steps 1 and 3: "Agrupar", "Ocultar", "Duplicar", "Eliminar"; never "Desagrupar".
- **Automation notes**: set `selectedObjectIds` to `[A, B, C]` and then `[A, C]` via `editorCommands`; assert the item names in both cases.

## TC-context-menu-06: Single object inside a group has no group action
- **Preconditions**: A and B grouped. Double click A (selects only A).
- **Steps**:
  1. Right click on A.
- **Expected**: Items are "Ocultar", "Duplicar", "Eliminar" only (no "Agrupar", no "Desagrupar"), matching the editor panel for the same selection.
- **Automation notes**: select only A's id; assert the three item names.

## TC-context-menu-07: The actions show wherever the click lands
- **Preconditions**: A selected.
- **Steps**:
  1. Right click on A.
  2. Esc, right click on B (not selected).
  3. Esc, right click on the floor.
  4. Esc, right click on the sky.
- **Expected**: Every time, the selection items appear on top with the divider and the insert section below. The selection stays A.
- **Automation notes**: open the menu with different `target` values (object face, floor point, `null`) and assert the selection items render in all cases.

## TC-context-menu-08: Ocultar and Mostrar
- **Preconditions**: A and B selected.
- **Steps**:
  1. Right click, click "Ocultar".
  2. Press `Ctrl/⌘ + Z`.
  3. In the objects list, hide A only with its eye toggle, then select A and B and right click.
  4. Hide B too with its eye toggle, select A and B from the objects list, right click.
  5. Click "Mostrar".
- **Expected**: Step 1: the menu closes, A and B disappear from the 3D view, the selection is cleared. Step 2: both visible and selected again in one step. Step 3: the item reads "Ocultar" (not every selected object is hidden). Step 4: the item reads "Mostrar" with the eye icon. Step 5: both objects are visible again.
- **Automation notes**: assert `isHidden` on both objects and empty `selectedObjectIds` after "Ocultar"; for step 4 set both hidden and selected through `editorCommands`, assert the "Mostrar" label, click it, assert `isHidden === false`.

## TC-context-menu-09: Duplicar
- **Preconditions**: A selected.
- **Steps**:
  1. Right click, click "Duplicar".
  2. Press `Ctrl/⌘ + Z`.
  3. Group A and B, select the group, right click, click "Duplicar".
- **Expected**: Step 1: the menu closes; a copy of A appears next to it (same as Ctrl/⌘+D) and the copy is selected. Step 2: the copy is removed in one step. Step 3: a copy of the whole group appears and is selected; since MLM-58 the new group has the source group's name ("Mueble 1"), not a new "Mueble N".
- **Automation notes**: compare object count and `selectedObjectIds` before/after; assert the same result as `editorCommands.duplicateObjects`.

## TC-context-menu-10: Eliminar
- **Preconditions**: A and B selected.
- **Steps**:
  1. Right click and look at "Eliminar".
  2. Click "Eliminar".
  3. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: "Eliminar" is red (destructive style) and is the last selection item. Step 2: the menu closes, A and B are removed, nothing is selected. Step 3: both are back in one step.
- **Automation notes**: assert the `dr-dropdown__item` has the danger class; assert object count and history length.

## TC-context-menu-11: Insert items still work with a selection
- **Preconditions**: A selected.
- **Steps**:
  1. Right click on the floor away from A, click "Lámina de madera" in the "Insertar aquí" section.
  2. Right click on the sky, insert a shape.
- **Expected**: Step 1: a new wood sheet is added at the clicked point. Step 2: the shape is placed as from the objects library. The menu closes after each.
- **Automation notes**: same assertions as the existing insert-menu behavior; spy on `editorCommands.addObject` and assert its target argument.

## TC-context-menu-12: Right drag pans, no browser menu
- **Preconditions**: A selected.
- **Steps**:
  1. Press the right button on the floor, drag about 50 px, release.
  2. Right click without moving.
- **Expected**: Step 1: the camera pans; no menu opens. Step 2: the app menu opens and the browser's native context menu never appears.
- **Automation notes**: fire `pointerdown`/`pointerup` with `button: 2` and a distance > 4 px, assert `insertMenu` stays `null`; fire `contextmenu` and assert `defaultPrevented`.

## TC-context-menu-13: Closing the menu without choosing
- **Preconditions**: A selected.
- **Steps**:
  1. Right click, then press Esc.
  2. Right click, then left click on empty space outside the menu.
- **Expected**: The menu closes both times and no selection action runs (objects and undo history unchanged). Whether the outside click in step 2 also clears the selection depends on the existing click-on-empty-space behavior and isn't part of this feature.
- **Automation notes**: assert `insertMenu === null` and history length unchanged.

## TC-context-menu-14: Insert position after the shared raycast refactor (regression for MLM-32)
- **Preconditions**: wood sheet B (600 x 400 x 200 mm) centered at x = 1000 on the floor; nothing else near.
- **Steps**:
  1. Right click on the middle of B's front face and choose "Tablero".
  2. Right click on empty floor and choose "Tablero".
  3. With the moving mode on and a corner move in progress (see TC-corner-move-10), right click: the menu doesn't open. Right click again.
- **Expected**: Step 1: the new sheet is placed against B's front face at the clicked point, as on `main`. Step 2: the new sheet is placed on the floor at the clicked point (Elevación 0). Step 3: the second right click opens the menu normally.
- **Automation notes**: `findInsertionTarget` now uses `createPointerRaycaster` + `findObjectFaceHit` + `findFloorHit` from `interactions/scene-raycast.ts`; assert the same `InsertionTarget` (face normal + point, or floor with `normal: { axis: "y", direction: 1 }`) as before for the same camera and pointer. Verified in Chrome on the branch and on `main`: identical positions ((1000, 200, 107.5) and (-500, 200, 1200)).

## TC-context-menu-15: A right click on empty space keeps the selection (MLM-43)
Regression: R3F's `onPointerMissed` also runs for `contextmenu`, so a right click on empty floor or sky cleared the selection (on macOS before the menu opened, so it showed only the insert section).
- **Preconditions**: 2048x1144 viewport; A and B selected.
- **Steps**:
  1. Right click on empty floor, away from every object.
  2. Esc, then right click on the sky (above the floor).
  3. Esc, then left click on empty floor.
- **Expected**: 1-2: the menu shows "Agrupar", "Ocultar", "Duplicar", "Eliminar", divider and the insert section; after Esc, A and B are still selected (inspector "Selección múltiple", "2 objetos"). 3: the selection is cleared (left clicks on empty space still do).
- **Automation notes**: call the canvas `onPointerMissed` handler with a `contextmenu` event and assert `selectedObjectIds` is unchanged; with a `click` event assert it's empty.

## TC-context-menu-16: Duplicar keeps the original names (MLM-58)
- **Preconditions**: 2048x1144 viewport; A renamed to "Lateral", B renamed to "Riel 2"; C keeps its default name.
- **Steps**:
  1. Select "Lateral", right click on it, click "Duplicar".
  2. Select "Riel 2", press Ctrl/⌘ + D.
  3. Select "Lateral" and "Riel 2" (Ctrl/⌘ + click), right click, click "Duplicar".
  4. Group one "Lateral" and C, rename the group to "Cajonera", select it and press Ctrl/⌘ + D.
  5. Add a wood sheet with the toolbar button, then select two loose objects and group them (Ctrl/⌘ + G).
- **Expected**: Step 1: the objects list shows two "Lateral" rows; the copy is selected and its inspector name is "Lateral" (not "Lateral 2"). Step 2: two "Riel 2" rows (not "Riel 3"). Step 3: one more "Lateral" and one more "Riel 2". Step 4: a second group "Cajonera" (not "Mueble N") with a "Lateral" and a copy of C with C's exact name. Step 5: the new sheet still gets a numbered "Tablero N" (next free number) and the new group a numbered "Mueble N".
- **Automation notes**: after `editorCommands.duplicateObjects(ids)`, assert every new object's `name` equals its source's and every new group's `name` equals its source group's.
