# Corner move

Manual test cases for the corner move of the moving mode (MLM-32): click a corner of the selection, then click a target, and the whole selection moves so that corner lands on the target (magnetic snapping to corners, edge midpoints and edges of other objects within 15 px on screen; otherwise the clicked face, or the floor on empty space). Code: `src/features/editor-3d/interactions/corner-move/`, `api/corner-move-commands.ts`, `api/corner-move-utils.ts`, `core/box-anchors.ts`, `interactions/scene-raycast.ts`. Spec: "Corner move" in `docs/specs/editor-interactions.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, viewport 2048x1144, default camera, two wood sheets A and B of 600 x 400 x 200 mm (width x height x thickness; the 200 mm thickness keeps the front and back corners apart on screen) placed apart along X with B to the right of A (e.g. A centered at x = 0, B centered at x = 1000, both on the floor), the moving mode on (`M`) and A selected. "Corner (x, y, z)" means the bounding-box corner with those coordinates in millimeters; read positions in the inspector (X / Elevación / Z, measured from the left, bottom, back corner).

## TC-corner-move-01: Corner markers only on hover in moving mode
- **Preconditions**: moving mode off, A selected.
- **Steps**:
  1. Hover A.
  2. Press `M` to turn the moving mode on, hover A again.
  3. Move the pointer close (< 15 px) to A's top front right corner.
  4. Move the pointer onto B (not selected), then onto empty space far from A.
  5. Clear the selection (Esc) and hover A.
- **Expected**: Step 1: no markers. Step 2: 8 small blue markers with a white border on A's bounding-box corners. Step 3: that corner's marker becomes bigger and orange. Step 4: no markers over B, none on empty space far from A. Step 5: no markers.
- **Automation notes**: assert `editorQueries.getHoveredSourceCorner()` (null / `{ objectId: "A", corner: null }` / `{ objectId: "A", corner: {...} }`) after synthetic `pointermove` events on the canvas container; the markers are a `points` object (`SourceCornerMarkers`), so assert its presence in the R3F scene graph rather than the DOM. Mock `dataClient` (empty local draft).

## TC-corner-move-02: Corner to corner with snapping, one undo step
- **Steps**:
  1. Click (no drag) near A's top front right corner.
  2. Move the pointer close to B's top front left corner.
  3. Click.
  4. Press `Ctrl/⌘ + Z`, then `Ctrl/⌘ + Shift + Z`.
- **Expected**: Step 1: the markers disappear and the cursor becomes a crosshair; nothing is highlighted on B. Step 2: an orange dashed ghost of A and an orange line from the picked corner follow the pointer and jump so the ghost's corner sits exactly on B's corner. Step 3: A moves; A's top front right corner coincides exactly with B's top front left corner (with the default scene, A X goes from -300 to 100, Elevación and Z unchanged); A stays selected; the preview disappears. Step 4: one undo puts A back at its original position, redo moves it again.
- **Automation notes**: `startCornerMove({ sourceCorner })`, `setCornerMoveTarget(findPointerTarget(...))` with a mocked camera, then `completeCornerMove()`; assert positions, `history.past.length` grew by 1, and `undo()` restores them. Verified in Chrome: A position (0,200,0) → (400,200,0) → undo → redo.

## TC-corner-move-03: Snap to an edge midpoint and to an edge
- **Steps**:
  1. Pick A's top front right corner, click near the middle of B's top front edge.
  2. Undo. Pick the same corner, click on B's top front edge about a quarter of the way from its left end (away from the midpoint and the corners).
- **Expected**: Step 1: A's corner lands exactly on the midpoint of that edge (A moves +700 mm in X, nothing else). Step 2: A's corner lands on the edge: Elevación and Z are exactly unchanged, X follows the pointer along the edge (whole millimeters).
- **Automation notes**: unit test `findPointerTarget` with a fixed camera: kind `edge-midpoint` / `edge`; for `edge`, the two coordinates across the edge equal the edge's exactly.

## TC-corner-move-04: Alt disables snapping
- **Steps**:
  1. Pick A's top front right corner.
  2. Move the pointer near B's top front left corner while holding Alt, then release Alt without moving the pointer, then press it again.
  3. Click with Alt held.
- **Expected**: Step 2: with Alt the ghost follows the face or floor point under the pointer and doesn't jump to the corner; releasing Alt makes it snap to the corner at once, pressing it again unsnaps it. Step 3: A's corner lands on the point under the pointer, not exactly on B's corner.
- **Automation notes**: `findPointerTarget({ isSnappingEnabled: false })` returns kind `face`/`floor`; dispatch `keydown`/`keyup` Alt on `window` and assert the stored target changes without a pointer move.

## TC-corner-move-05: Click on a face
- **Steps**:
  1. Pick A's bottom front right corner.
  2. Click in the middle of B's front face (far from its edges).
- **Expected**: A's corner lands on the clicked point of the face: A's front face is exactly in the plane of B's front face (A Z = B Z), X and Elevación follow the clicked point.
- **Automation notes**: target kind `face`; the coordinate along the face normal comes from B's box exactly (no rounding drift).

## TC-corner-move-06: Click on empty space lands on the floor
- **Steps**:
  1. Pick A's bottom front right corner.
  2. Move over empty floor (no object under the pointer) in front of A, then click.
- **Expected**: The ghost follows the floor under the pointer. After the click A's bottom corner is on the floor at the clicked point (Elevación 0), and A stays selected (the click on empty space does not clear the selection).
- **Automation notes**: target kind `floor` with `y = 0`; assert `selectedObjectIds` unchanged after the click (`onPointerMissed` skipped while the corner move is active).

## TC-corner-move-07: Floor clamp
- **Steps**:
  1. Pick A's top front right corner.
  2. Move over empty floor and look at the ghost, then click.
- **Expected**: The ghost rests on the floor (it doesn't sink below it) and the commit puts A there: Elevación 0, X and Z follow the target; the corner is not on the floor point (it's 400 mm above it).
- **Automation notes**: `clampOffsetAboveFloor` unit test; assert `getCornerMoveOffset().y === -unionBox.min.y` when the raw offset would go below 0, and that the preview box equals the committed box.

## TC-corner-move-08: Groups and multi-selections
- **Preconditions**: a group G with A and a narrower sheet C (200 mm wide) placed behind and to the left of A, so the group's bounding box has corners in empty space; B apart. Click A (selects G).
- **Steps**:
  1. Hover A, then move toward the group box's front top right corner that is in empty space.
  2. Click there, then click B's top front left corner.
  3. Undo. Hover C and pick one of C's own corners, then click a corner of B.
  4. Repeat steps 1 to 3 with A and B selected with Ctrl/⌘ + click (no group), using another sheet as target.
- **Expected**: Step 1: markers on A's own 8 corners and on the 8 corners of the dashed group box; the one near the pointer turns orange even in empty space. Step 2: the ghost is the whole group box; after the click A and C move by the same offset and the group box corner lands on B's corner. Step 3: same, from C's own corner. Each move is one undo step. Step 4: same behavior for the multi-selection.
- **Automation notes**: `getSourceCornerCandidates({ hoveredObject, selectedObjects })` returns up to 16 unique points; assert every selected object's position changes by the same vector. Verified in Chrome: A (0,200,0) → (400,200,-400), C (-200,200,400) → (200,200,0).

## TC-corner-move-09: Esc cancels
- **Steps**:
  1. Pick A's corner, move near B's corner.
  2. Press Esc.
  3. Click near B's corner.
- **Expected**: Step 2: ghost and line disappear, the cursor is back to normal, A doesn't move, the undo button stays disabled, A stays selected. Step 3: a normal click (selects B), no move.
- **Automation notes**: keydown Escape on `document.body`; assert `cornerMove === null`, positions and `history.past` unchanged, `selectedObjectIds` unchanged after the Esc.

## TC-corner-move-10: Right click cancels without opening the insert menu
- **Steps**:
  1. Pick A's corner, move over empty floor.
  2. Right click (no drag).
  3. Right click again on the same spot.
- **Expected**: Step 2: the corner move is cancelled, nothing moves, no undo step, A stays selected, the insert menu does not open. Step 3: the insert menu opens as usual.
- **Automation notes**: dispatch `pointerdown`/`pointerup` with `button: 2` on the canvas container and `contextmenu` both before and after the `pointerup` (macOS/Linux fire it on press, Windows on release); assert `insertMenu === null` and `selectedObjectIds` unchanged in both orders (the release-order case currently clears the selection, see MLM-32 QA round 1).

## TC-corner-move-11: Orbit and zoom between the two clicks
- **Steps**:
  1. Pick A's corner.
  2. Left drag on empty space to orbit the camera, then zoom with the wheel.
  3. Move the pointer over empty floor and click.
- **Expected**: Step 2: the camera orbits/zooms, nothing moves and the corner move stays active. Step 3: A moves to the floor point.
- **Automation notes**: a `pointerdown` + `pointermove` beyond `DRAG_THRESHOLD_PX` + `pointerup` + `click` must not call `completeCornerMove`.

## TC-corner-move-12: Moving mode off or box selection on cancels
- **Steps**:
  1. Pick A's corner, press `M` twice (off and on), click near B's corner.
  2. Pick A's corner, press `B`, then `M`, click near B's corner.
- **Expected**: In both cases the corner move is cancelled (no preview after the key press), A doesn't move and the undo button stays disabled.
- **Automation notes**: `setMovingModeActive(false)` and `setBoxSelectionActive(true)` clear `cornerMove` and `hoveredSourceCorner`.

## TC-corner-move-13: Drag-to-move still works, also from a corner
- **Steps**:
  1. Press on A's top front right corner (marker orange) and drag ~100 px, release.
  2. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: A is dragged on the floor plane as before (snap guides, Shift for vertical), no corner move starts. Step 2: one undo restores A.
- **Automation notes**: same as TC-moving-mode-06; assert `cornerMove` stays null after the drag.

## TC-corner-move-14: All object types
- **Preconditions**: for each type (Tablero, Cinta métrica, Riel telescópico, Forma, Texto), a new project with only that object, added from the toolbar (selected), moving mode on.
- **Steps**:
  1. Hover the object, then a corner of it.
  2. Click the corner, then click empty floor.
- **Expected**: Markers on the bounding-box corners (only 2, at its ends, for the measuring tape). The object moves so the picked corner is on the floor point (or rests on the floor when picked from the top).
- **Automation notes**: `getBoxCorners` returns 8 points for box types and 2 for the measuring tape; `getBoxEdges` 12 / 1.

## TC-corner-move-15: Hidden and moving objects are never targets
- **Steps**:
  1. Hide B (eye icon in the objects list). Pick A's corner and move near where B's corners were.
  2. Pick A's corner and move near A's own other corners.
- **Expected**: Step 1: no snapping to B (the ghost follows the floor). Step 2: no snapping to A's own corners.
- **Automation notes**: `findPointerTarget` with `excludeObjectIds` and a hidden object in the store never returns their anchors.

## TC-corner-move-16: Shortcuts modal
- **Steps**:
  1. Open "Teclado y ratón" in the toolbar.
- **Expected**: The mouse section lists "Clic en una esquina y clic en el destino (modo mover)" → "Mover de esquina a esquina (Alt: sin imán; Esc o clic derecho: cancelar)", and the Esc row starts with "Cancelar el movimiento de esquina".
- **Automation notes**: render the modal and `getByText` both strings.

## TC-corner-move-17: Guides are ignored by the corner move (MLM-35)
- **Preconditions**: the default scene plus a guide line made with Medir (`L`, click A's bottom front right corner, click a floor point to the right along X, `L` again), so a guide crosses the floor between A and B.
- **Steps**:
  1. Press `Ctrl/⌘ + A` (A, B and the guide are selected), press `M`, hover A and click one of the selection's corners.
  2. Move the pointer along the guide on the floor, then near B's top front left corner, and click.
  3. Undo.
- **Expected**: Step 1: the source-corner markers are those of A and of the box of A + B only (the guide adds no corner and doesn't stretch the box). Step 2: the ghost never snaps to the guide (it follows the floor), then snaps to B's corner; A and B move, the guide stays where it was (same position in an export). Step 3: one undo restores A and B.
- **Automation notes**: `getSourceCornerCandidates` with a guide among `selectedObjects` returns the same points as without it; `startCornerMove` stores `objectIds` without the guide id; `findPointerTarget` never returns a guide's position (guides are excluded from `getObjectBoxes`). Verified in Chrome after the move of the finder to `interactions/point-snapping/`: corner to corner with snapping, Alt (face point, no snap) and right-click cancel behave as before.

## TC-corner-move-18: Right-click cancel keeps the selection whatever the contextmenu order (MLM-33)
Regression: on Windows the browser fires `contextmenu` after the right button's release, when the corner move is already cancelled, so the cancelling right click on empty space cleared the selection.
- **Preconditions**: the default setup. For the Windows order without a Windows machine: Chrome DevTools console on the editor, with `const c = document.querySelector("canvas")`.
- **Steps**:
  1. Click one of A's corners, move the pointer over empty floor and right click without moving.
  2. Windows (or simulated): pick A's corner again, move over empty floor, right click. To simulate, after picking run `const o = { button: 2, bubbles: true, clientX: 200, clientY: 600 }; c.dispatchEvent(new PointerEvent("pointerdown", o)); c.dispatchEvent(new PointerEvent("pointerup", o)); c.dispatchEvent(new MouseEvent("contextmenu", o));` (a point over empty floor).
  3. Pick A's corner, then right-drag (pan) more than a few pixels and release.
  4. With no corner move (A selected, no corner picked), right click on empty floor (and the simulated sequence of step 2).
- **Expected**: 1-2: the ghost and line disappear, nothing moves, A stays selected, the insert menu doesn't open, no undo step. 3: the camera pans, the corner move stays active (ghost still follows the pointer). 4: the insert menu opens and A stays selected (since MLM-43 right clicks never change the selection; before it, the selection was cleared).
- **Automation notes**: with the corner move active, dispatch `pointerdown`/`pointerup` (button 2) then `contextmenu` on the canvas, and also `pointerdown`, `contextmenu`, `pointerup`; assert `selectedObjectIds` is unchanged in both orders. Without a corner move, assert the selection is cleared in both orders.

## TC-corner-move-19: Changing the moving objects cancels the corner move (MLM-34)
Regression: the source corner was kept as a point, so nudging A after picking its corner made the commit land 10 mm off target (A at x = 410 instead of 400).
- **Preconditions**: the default setup; note A's X in the inspector.
- **Steps**:
  1. Click A's top front right corner, press → (nudges A by 10 mm), then click B's top front left corner.
  2. Pick A's corner again, change A's X (or its width) in the inspector and press Enter, then move the pointer over B and click B's corner.
  3. Nudge A with →, pick A's corner, press Ctrl/⌘ + Z (undoes the nudge), then click B's corner.
  4. Select B, press ← (nudges B), then select A again. Pick A's top front right corner, move the pointer around and press/release Alt, press Ctrl/⌘ + Z (undoes B's nudge, A untouched, selection unchanged), then click B's top front left corner.
  5. After step 1, hover A's corners again, pick the top front right one and click B's top front left corner.
- **Expected**: 1-3: as soon as A changes, the orange ghost and line disappear; the next click doesn't move A (only the change itself is in the undo history, no corner-move step). 4: pointer moves, Alt and the undo of B's change keep the corner move (ghost still shown); the click moves A so its corner lands on B's (A's X = B's X − 600). 5: the corner markers come back on hover and the new corner move lands exactly on target.
- **Automation notes**: unit-test `haveMovingObjectsChanged` (same references → false; a replaced, removed or undone object → true; other objects replaced or the array reordered → false). With a corner move active, call `nudgeObjects` on A and assert `getCornerMove()` is `null`; replace another object and assert it's kept.
