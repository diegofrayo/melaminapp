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
  1. Press on A (unselected) and drag it on the floor.
  2. Hold Shift while dragging A.
  3. Hold Alt while dragging A near B.
  4. Drag A down while holding Shift.
  5. Select A and B (`Ctrl/⌘ + click`), drag B.
  6. Select the group (A + C), drag C.
  7. Undo once after each drag.
- **Expected**: 1: A gets selected and moves on the floor, snapping to B and to a 10 mm grid. 2: A moves up and down. 3: no snapping. 4: A stops at the floor. 5: both move together. 6: the whole group moves. 7: each drag is undone in one step. While dragging the cursor is `grabbing`; after releasing over the object it's `move` again.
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
  1. Click empty space, select A, select B, undo and redo a move.
  2. New scene (toolbar), import a scene file.
  3. Export the scene and open the JSON.
  4. Reload the page.
- **Expected**: 1 and 2: the button stays pressed. 3: the JSON has no moving mode field. 4: the mode is off after the reload. Toggling the mode never enables the undo button nor triggers the local draft autosave.
- **Automation notes**: assert `isMovingModeActive` after each command; assert `serializeSceneFile` output has no such key; spy on `dataClient.sceneDrafts` save and assert it isn't called by a toggle.

## TC-moving-mode-10: Box selection and empty space in both modes
- **Steps**:
  1. Mode off, box selection on (`B`): drag a rectangle starting on A.
  2. Mode on, box selection on: drag a rectangle starting on A.
  3. Box selection off, both modes: drag on empty space; right drag anywhere.
- **Expected**: 1 and 2: a rectangle is drawn and the objects touching it are selected; nothing moves, the camera doesn't orbit. 3: left drag orbits, right drag pans.
- **Automation notes**: the box selection listeners are capture-phase on the canvas container; dispatch pointer events on the container and assert the selection and positions.

## TC-moving-mode-11: Shortcuts list
- **Steps**:
  1. Open the shortcuts list in the editor panel.
- **Expected**: "Ratón": "Arrastrar (modo mover)" → "Mover", "Mayús + arrastrar (modo mover)", "Alt + arrastrar (modo mover)", "Arrastrar un tirador (sin modo mover)" → "Redimensionar". "Teclado": `M` → "Activar / desactivar el modo mover", between `B` and `H`.
- **Automation notes**: render the shortcuts list and assert the texts from `editor-shortcuts-list.content.ts`.
