# Moving mode

Manual test cases for the moving mode of the 3D editor (task `mlm-02`): objects can only be dragged while the mode is on. It's toggled with the toolbar button next to box selection (`MOVE` icon) or the `M` key. Code: `src/features/editor-3d/interactions/move/use-move-interaction.ts`, `scene/scene-object-node.tsx`, `scene/scene-objects.tsx`, `store/interaction-store.ts`, `src/features/editor-panel/components/editor-toolbar.tsx`. Spec: `docs/specs/editor-interactions.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, two wood sheets added from the object library and placed apart (A and B), box selection off.

## TC-moving-mode-01: The mode is off on load
- **Preconditions**: signed out, open `/` (redirects to `/project/<uuid>`).
- **Steps**:
  1. Look at the editor toolbar, right after the box selection button.
  2. Hover the new button.
- **Expected**: A button with the move icon (four arrows) sits right after the box selection button, in the same group. It isn't pressed (`aria-pressed="false"`). Its tooltip / `aria-label` reads "Modo mover (M): arrastra los objetos seleccionados para moverlos".
- **Automation notes**: render the editor page; `getByRole("button", { name: /Modo mover/ })` has `aria-pressed="false"` and is the next sibling of the box selection button. Mock `dataClient` (no cloud project, empty local draft).

## TC-moving-mode-02: Toggle with the button and with M
- **Steps**:
  1. Click the moving mode button.
  2. Click it again.
  3. Press `M`.
  4. Press `Shift + M`, then `M` again.
  5. Press `Ctrl/⌘ + M`.
  6. Select A, click the "name" input in the inspector, type `m`.
- **Expected**: Step 1: the button shows the pressed style and `aria-pressed="true"`. Step 2: back to not pressed. Step 3: pressed again (the button follows the shortcut). Step 4: each press toggles it (off, then on). Step 5: the mode doesn't change. Step 6: the letter is typed in the input and the mode doesn't change.
- **Automation notes**: `userEvent.keyboard("m")` on `document.body` and assert `aria-pressed` flips; `userEvent.type(input, "m")` and assert it doesn't. Assert `editorQueries.isMovingModeActive()` matches the button.

## TC-moving-mode-03: Mode off, dragging over an object orbits the camera
- **Preconditions**: mode off. Select B.
- **Steps**:
  1. Press the left button on A and drag across the view, then release over empty space.
  2. Press on A again and drag, releasing over A.
  3. Press `Ctrl/⌘ + Z`.
- **Expected**: Steps 1 and 2: the camera orbits; A doesn't move; the selection stays on B (it is neither replaced by A nor cleared). Hover cursor over A is `pointer`. Step 3: undoes whatever was done before (no undo step was added by the orbits).
- **Automation notes**: hard to automate the orbit; in an R3F test, dispatch pointerdown on A, pointermove > 3 px, pointerup and a click with `delta > 3`; assert positions, `selectedObjectIds` and history length unchanged and `controls.enabled` never set to false.

## TC-moving-mode-04: Mode off, click selection
- **Preconditions**: mode off. Group A with a third sheet C (select A and C, `Ctrl/⌘ + G`), then click empty space.
- **Steps**:
  1. Click B (no drag).
  2. Click A.
  3. `Ctrl/⌘ + click` B.
  4. `Ctrl/⌘ + click` B again.
  5. Double click A.
  6. Press Esc to stop renaming, then click empty space.
  7. Place B in front of A from the camera's point of view and click the part of B that covers A.
- **Expected**: 1: B selected. 2: A and C selected (whole group). 3: A, C and B selected. 4: B removed. 5: only A selected and its name is in edit mode in the objects list. 6: selection cleared. 7: only B is selected.
- **Automation notes**: assert `editorQueries.getSelectedObjectIds()` after each step; assert `renamingObjectId === A.id` after the double click.

## TC-moving-mode-05: Mode off, resize handles work as before
- **Preconditions**: mode off.
- **Steps**:
  1. Click A, drag the right (X) handle outwards.
  2. Hover the handle after releasing.
  3. Undo.
  4. Click the group (A + C) from TC-04 and drag a handle of the group.
  5. Double click A (inside the group), then click (no drag) on a resize handle of A.
  6. Select a sheet that has another object right behind its right handle (from the camera's view) and click (no drag) the outer half of that handle.
- **Expected**: 1: A grows, with snapping; the cursor is `grabbing` while dragging. 2: the cursor is `ew-resize` again (restored after the drag). 3: a single undo restores the size. 4: the group resizes as a whole. 5 and 6: the selection doesn't change and the handles stay on the same box (regression check for QA round 1 issue 1, fixed in 901aaa2: the click used to pass through the handle and re-select the object behind it, which turned a single group member into the whole group, or selected the other object).
- **Automation notes**: dispatch pointer events on the handle mesh; assert `resizeObjects` effect on the size and one history entry; for 5/6 dispatch a click with `delta = 0` whose hits include the handle and an object and assert `selectedObjectIds` unchanged.

## TC-moving-mode-06: Mode on, dragging moves the selection
- **Preconditions**: mode on.
- **Steps**:
  1. Select A in the objects list (since MLM-60, pressing an unselected object turns the mode off, see TC-moving-mode-17), then press on A and drag it on the floor.
  2. Hold Shift while dragging A.
  3. Hold Alt while dragging A near B.
  4. Drag A down while holding Shift.
  5. Select A and B (`Ctrl/⌘ + click`), drag B.
  6. Select the group (A + C), drag C.
  7. Undo once after each drag.
- **Expected**: 1: A moves on the floor, snapping to B and to a 10 mm grid. 2: A moves up and down. 3: no snapping. 4: A stops at the floor. 5: both move together. 6: the whole group moves. 7: each drag is undone in one step. While dragging the cursor is `grabbing`; after releasing over the object it's `move` again.
- **Automation notes**: set `editorCommands.setMovingModeActive(true)`; dispatch pointer events; assert positions, `setObjectPositions` calls and history length +1 per drag.

## TC-moving-mode-07: Mode on, no resize handles
- **Steps**:
  1. Mode off, select A: the handles are visible.
  2. Press `M`.
  3. Select the group, then a single member (double click).
  4. Press `M` again.
- **Expected**: 2 and 3: no handles are rendered (the selection box and dimensions still are). 4: the handles come back. The inspector size fields keep working in both modes.
- **Automation notes**: assert `ResizeHandles` isn't in the R3F tree while `isMovingModeActive` is true.

## TC-moving-mode-08: Cursors
- **Steps**:
  1. Mode off, hover A (selected or not).
  2. Mode on, hover an unselected object, then a selected one.
  3. Keep the pointer on the selected object and press `M` twice without moving the mouse.
  4. Move the pointer to empty space.
- **Expected**: 1: `pointer`. 2: `pointer` over the unselected one, `move` over the selected one (also over any member of a selected group or multiple selection). 3: switches `move` → `pointer` → `move` without moving the mouse. 4: default cursor.
- **Automation notes**: assert `document.body.style.cursor` after pointerover/out and after toggling the store.

## TC-moving-mode-09: The mode persists and isn't saved
- **Preconditions**: mode on.
- **Steps**:
  1. Click empty space, select A and then B in the objects list, undo and redo a move.
  2. New scene (toolbar), import a scene file.
  3. Export the scene and open the JSON.
  4. Reload the page.
- **Expected**: 1 and 2: the button stays pressed. 3: the JSON has no moving mode field. 4: the mode is off after the reload. Toggling the mode never enables the undo button nor triggers the local draft autosave.
- **Automation notes**: assert `isMovingModeActive` after each command; assert `serializeSceneFile` output has no such key; spy on `dataClient.sceneDrafts` save and assert it isn't called by a toggle.

## TC-moving-mode-10: Box selection and empty space in both modes
- **Steps**:
  1. Mode off, box selection on (`B`): drag a rectangle starting on A.
  2. Box selection off, both values of the moving mode: drag on empty space; right drag anywhere.
- **Expected**: 1: a rectangle is drawn and the objects touching it are selected; nothing moves, the camera doesn't orbit. 2: left drag orbits, right drag pans. (Since `mlm-08` the moving mode and box selection can't be on together; see TC-moving-mode-12 to 15.)
- **Automation notes**: the box selection listeners are capture-phase on the canvas container; dispatch pointer events on the container and assert the selection and positions.

## TC-moving-mode-11: Shortcuts list
- **Steps**:
  1. Open the shortcuts modal with the keyboard button in the toolbar (since mlm-19).
- **Expected**: "Ratón": "Arrastrar (modo mover)" → "Mover", "Mayús + arrastrar (modo mover)", "Alt + arrastrar (modo mover)", "Arrastrar un tirador (sin modo mover)" → "Redimensionar". "Teclado": `M` → "Activar / desactivar el modo mover", between `B` and `H`.
- **Automation notes**: render the shortcuts list and assert the texts from `editor-shortcuts-list.content.ts`.

## TC-moving-mode-12: Turning the moving mode on turns box selection off
Task `mlm-08`: the moving mode and box selection are mutually exclusive (`api/selection-commands.ts`).
- **Preconditions**: moving mode off. Select A.
- **Steps**:
  1. Press `B`.
  2. Press `M`.
  3. Drag A.
  4. Press `B` again, then click the moving mode button in the toolbar.
- **Expected**: 1: only the box selection button is pressed; the 3D view cursor is a crosshair. 2: only the moving mode button is pressed (`aria-pressed="true"`), box selection's button is `aria-pressed="false"`, the crosshair is gone and the resize handles of A are hidden. 3: A moves (one undo step). 4: same state as step 2.
- **Automation notes**: `userEvent.keyboard("b")` then `"m"`; assert `aria-pressed` on both buttons, `editorQueries.isMovingModeActive() === true`, `useIsBoxSelectionActive()` false and the canvas container has no `cursor-crosshair` class. Then dispatch a drag on A and assert its position changed.

## TC-moving-mode-13: Turning box selection on turns the moving mode off
- **Preconditions**: moving mode on (`M`). Select A.
- **Steps**:
  1. Press `B`.
  2. Drag a rectangle starting on A that also touches B.
  3. Press `M`, then click the box selection button in the toolbar.
- **Expected**: 1: only the box selection button is pressed; the cursor is a crosshair; the resize handles of A are shown again. 2: a rectangle is drawn, A and B end selected, nothing moves and the camera doesn't orbit. 3: same state as step 1.
- **Automation notes**: assert both `aria-pressed` values after each step; assert `isMovingModeActive()` false and handles rendered (`scene-objects.tsx` `isObjectResizable`); dispatch capture-phase pointer events on the canvas container and assert the selection and unchanged positions.

## TC-moving-mode-14: Turning a mode off leaves both off
- **Steps**:
  1. Press `B`, then `B` again.
  2. Press `B`, then Esc.
  3. Press `M`, then `M` again.
  4. Click the box selection button twice; click the moving mode button twice.
  5. With both off, press Esc.
- **Expected**: after each of steps 1 to 4 neither button is pressed, the cursor is the default one and dragging A orbits the camera. Step 5: Esc clears the selection and doesn't turn any mode on.
- **Automation notes**: assert both `aria-pressed="false"` and both flags false in `useInteractionStore` after each step.

## TC-moving-mode-15: The two buttons are never pressed at the same time
- **Steps**:
  1. Press, quickly, in this order: `B`, `M`, `B`, `M`, `M`, `B`, Esc, `M`, `B`; mixing in clicks on both toolbar buttons.
- **Expected**: after every press at most one of the two buttons is pressed, and the pressed one is the last mode turned on (or none after turning it off / Esc).
- **Automation notes**: loop through a random sequence of `toggleBoxSelection` / `toggleMovingMode` / `setBoxSelectionActive(false)` calls and assert `!(isBoxSelectionActive && isMovingModeActive)` after each; also assert `selectionRectangle === null` after any call that turns a mode on.

## TC-moving-mode-16: Turning box selection off mid-drag cancels the rectangle
Task `MLM-10` (regression): the drag listeners used to survive the mode change, so the rectangle kept being drawn and the selection was replaced on release.
- **Preconditions**: select A only. Box selection on (`B`).
- **Steps**:
  1. Press the left button on empty space and drag a rectangle over A and B; without releasing, press `M`.
  2. Keep moving the mouse (also outside the 3D view), then release.
  3. Drag A.
  4. Repeat steps 1-2 pressing `B` instead of `M`, then with Esc, then with `L` (Medir), turning box selection back on (`B`) and reselecting only A before each one.
  5. Box selection on, drag a rectangle over A and B and release normally; then Shift + drag over another object; then click A without dragging; then click empty space.
- **Expected**: 1: the rectangle disappears as soon as `M` is pressed; the moving mode button is pressed and box selection's isn't. 2: no rectangle is drawn again; on release the selection is still only A. 3: A moves (one undo step). 4: same as 1-2 for each key: the rectangle disappears at once, the selection is still only A, and the new state is the expected one (`B`/Esc: no mode on, dragging A orbits; `L`: Medir on). Pressing `B` again afterwards and dragging a new rectangle selects as usual. 5: A and B end selected; the Shift drag adds to the selection; clicking A selects only A; clicking empty space clears the selection.
- **Automation notes**: dispatch capture-phase `pointerdown` on the canvas container, a `pointermove` on `window`, then call `editorCommands.toggleMovingMode()` (or `setBoxSelectionActive(false)` / `setMeasureToolActive(true)`); assert `selectionRectangle === null`; dispatch more `pointermove` + `pointerup` on `window` and assert `selectionRectangle` stays `null` and the selected ids are unchanged.

## TC-moving-mode-17: Clicking another object turns the mode off
Task `MLM-60`: with the mode on, a press without Ctrl/⌘ on an object outside the selection selects it and turns the mode off.
- **Preconditions**: A selected, moving mode on (`M`).
- **Steps**:
  1. Click B (no drag).
  2. Look at the toolbar and at B.
  3. Press `M`, then drag B a little.
- **Expected**: 1: only B is selected. 2: the moving mode button isn't pressed (`aria-pressed="false"`), B's resize handles are shown, the corner markers are gone and the hover cursor over B is `pointer`. 3: the mode is on again and B moves (one undo step).
- **Automation notes**: `editorCommands.setMovingModeActive(true)`, select A; dispatch pointerdown + click with `delta = 0` on B; assert `getSelectedObjectIds()` is `[B.id]` and `isMovingModeActive()` is false.

## TC-moving-mode-18: Pressing another object and dragging orbits, nothing moves
- **Preconditions**: A selected, moving mode on. Note A's and B's positions in the inspector.
- **Steps**:
  1. Press the left button on B and drag across the view, then release.
  2. Look at the undo button, then press `Ctrl/⌘ + Z` once.
  3. Turn the mode on, click empty space (selection cleared, mode still on) and click A.
- **Expected**: 1: B is selected, the mode turns off and the camera orbits; neither A nor B moves. 2: the drag added no undo step (undo reverts whatever was done before, not a move). 3: A is selected and the mode is off.
- **Automation notes**: dispatch pointerdown on B, pointermove > 3 px on `window`, pointerup; assert positions and history length unchanged, `controls.enabled` never set to false, `isMovingModeActive()` false.

## TC-moving-mode-19: Groups, selected objects and Ctrl/⌘ keep the mode on
- **Preconditions**: group A with a third sheet C (select A and C, `Ctrl/⌘ + G`); click A (the whole group is selected); moving mode on.
- **Steps**:
  1. Press on C and drag.
  2. Press on A and drag.
  3. Double click C.
  4. `Ctrl/⌘ + click` B, then `Ctrl/⌘ + click` B again.
  5. With the mode off, click B; press `M`; click the group A + C in the objects list.
- **Expected**: 1 and 2: the mode stays on and the whole group moves (one undo step each). 3: only C is selected (renaming in the objects list) and the mode stays on. 4: B is added, then removed; the mode stays on. 5: the group is selected from the list and the mode stays on.
- **Automation notes**: assert `isMovingModeActive()` true after each step; positions of A and C change by the same offset.

## TC-moving-mode-20: Other selection changes leave the mode on
- **Preconditions**: A selected, moving mode on.
- **Steps**:
  1. Click B's row in the objects list.
  2. Press Esc.
  3. Press `Ctrl/⌘ + A`, then click empty space.
  4. Select A in the objects list, drag it (it's selected), then undo and redo.
- **Expected**: after every step the moving mode button is still pressed. Step 1: B is selected. Step 2: the selection is cleared. Step 3: everything is selected, then nothing. Step 4: A moves, the undo restores it and the redo moves it again.
- **Automation notes**: call the matching `editorCommands` (`selectObject` from the list, `clearSelection`, `selectAll`, `undo`/`redo`) and assert `isMovingModeActive()` stays true.

## TC-moving-mode-21: A corner move in progress isn't affected
- **Preconditions**: A selected, moving mode on, B apart from A.
- **Steps**:
  1. Click a corner of A (the corner move starts), then click a corner of B.
- **Expected**: A's corner lands on B's corner (see `docs/qa/corner-move.md`); B isn't selected, A stays selected and the mode stays on.
- **Automation notes**: with `isCornerMoveActive()` true, a pointerdown on B returns before the selection logic; assert `getSelectedObjectIds()` is `[A.id]` and the mode is on.
