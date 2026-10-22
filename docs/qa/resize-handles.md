# Resize handles

Manual test cases for resizing objects with the handles in the 3D view, including the resize on both sides with Ctrl/⌘ (task `MLM-41`) and the corner handles (task `MLM-49`). Code: `src/features/editor-3d/interactions/resize/resize-handle.tsx`, `corner-resize-handle.tsx`, `corner-resize-drag.ts`, `src/features/editor-3d/core/corner-resize.ts`, `src/features/editor-3d/api/resize-objects.ts`, `src/features/editor-3d/core/symmetric-resize.ts`. Spec: "Resize handles" in `docs/specs/editor-interactions.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, signed out, new project, moving mode off, box selection off, one wood sheet (A) added from the toolbar and selected, with its width set to 50 cm in the inspector. "Ctrl/⌘" is Ctrl on Windows/Linux and ⌘ on macOS. Read sizes and positions in the inspector (it shows centimeters).

## TC-resize-handles-01: Normal resize keeps the opposite face in place
- **Steps**:
  1. Note A's width and X position.
  2. Without any key, drag the width handle on the right side of A 1 cm outwards and release.
  3. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 2: the width grows by 1 cm (51 cm) and the left face stays where it was. Step 3: A is back to 50 cm at its original position.

## TC-resize-handles-02: Ctrl/⌘ grows the object on both sides
- **Steps**:
  1. Note where A's left and right faces are (e.g. against the floor grid lines).
  2. Hold Ctrl/⌘, drag the right width handle 1 cm outwards and release.
  3. Repeat with the left width handle, dragging it 1 cm outwards (to the left).
- **Expected**: Step 2: A is 52 cm wide; the right face moved 1 cm right and the left face 1 cm left, so A's center didn't move. Step 3: A is 54 cm wide, again growing 1 cm on each side, center unchanged.

## TC-resize-handles-03: Ctrl/⌘ shrinks the object on both sides
- **Steps**:
  1. Hold Ctrl/⌘ and drag the right width handle 1 cm inwards, release.
  2. Hold Ctrl/⌘ and drag the right width handle far inwards, past the left face.
- **Expected**: Step 1: A is 48 cm wide, 1 cm smaller on each side, center unchanged. Step 2: A shrinks to its minimum width (0.1 cm) around the same center and never flips or gets a negative size.

## TC-resize-handles-04: Every resizable axis
- **Steps**:
  1. Rotate the camera so A's depth handles are visible. Hold Ctrl/⌘ and drag a depth handle 1 cm outwards.
  2. Set A's Y position so it floats 20 cm above the floor (move it up with Shift + drag in moving mode, or nudge it). Hold Ctrl/⌘ and drag the top height handle 1 cm up.
- **Expected**: Step 1: the depth grows 2 cm, 1 cm on each side. Step 2: the height grows 2 cm, the top goes up 1 cm and the bottom goes down 1 cm. A wood sheet's thickness has no handles, so there's nothing to drag on that axis.

## TC-resize-handles-05: Pressing or releasing Ctrl/⌘ mid-drag
- **Steps**:
  1. Start dragging A's right width handle outwards without any key.
  2. Without releasing the mouse, press and hold Ctrl/⌘, keep dragging.
  3. Still dragging, release Ctrl/⌘, keep dragging, then release the mouse.
  4. Press `Ctrl/⌘ + Z` once.
- **Expected**: Step 1: only the right face moves. Step 2: as soon as the key is pressed, the left face moves out by the same amount the right face moved from where the drag started. Step 3: when the key is released, the left face goes back to its original place and only the right face follows the pointer. Step 4: a single undo restores A to its size and position from before the drag.

## TC-resize-handles-06: Snapping still applies with Ctrl/⌘
- **Preconditions**: a second wood sheet B placed to the right of A with a gap of a few cm between them.
- **Steps**:
  1. Select A, hold Ctrl/⌘ and slowly drag its right width handle towards B's left face.
  2. Keep Ctrl/⌘ held, also hold Alt, and drag again.
- **Expected**: Step 1: the right face snaps to B's left face (the snap guide shows) and to 1 cm steps, and the left face mirrors that movement. Step 2: no snapping, the size follows the pointer by the millimeter, still on both sides.

## TC-resize-handles-07: Stops at the floor when dragging the top
- **Preconditions**: A resting on the floor (Y = 0), standing up so it has height handles (e.g. its height is resizable in its current rotation).
- **Steps**:
  1. Hold Ctrl/⌘ and drag the top height handle 5 cm up.
  2. Set A's Y position to 2 cm. Hold Ctrl/⌘ and drag the top height handle 5 cm up.
- **Expected**: Step 1: the bottom stays on the floor and the top follows the pointer, so the height grows 5 cm (not 10 cm) and A never goes below the floor. Step 2: the height first grows on both sides until the bottom touches the floor (after 2 cm), then only the top keeps following the pointer: final height +7 cm, bottom at Y = 0.

## TC-resize-handles-08: Stops at the floor when dragging the bottom
- **Preconditions**: A standing up with its bottom at Y = 3 cm.
- **Steps**:
  1. Hold Ctrl/⌘ and drag the bottom height handle 10 cm down.
- **Expected**: The bottom goes down to the floor (3 cm) and stops there, and the top goes up 3 cm, so the height grows 6 cm. Dragging further down doesn't change anything; A never goes below the floor.

## TC-resize-handles-09: Groups ignore Ctrl/⌘
- **Preconditions**: A and a second sheet B grouped (select both, `Ctrl/⌘ + G`); the group selected.
- **Steps**:
  1. Hold Ctrl/⌘ and drag the group's right width handle 1 cm outwards.
- **Expected**: The group resizes as without the key: its left face stays in place and the width grows 1 cm.

## Corner handles (MLM-49)

Preconditions for these cases (unless a case says otherwise): 2048x1144 viewport, moving mode off, a shape S selected (default size, resting on the floor), camera looking at it from above and at an angle so its top face and two side faces are visible.

## TC-resize-handles-10: Corner handles are shown
- **Steps**:
  1. Look at S.
  2. Hover one of its corner cubes, then move the pointer away.
- **Expected**: Step 1: S shows 8 small blue cubes on its corners plus the usual sphere handles at its face centers. The cubes keep the same size on screen when zooming in and out. Step 2: on hover the cube grows a bit and turns darker blue, and the cursor is a diagonal resize arrow; it goes back to normal when the pointer leaves.

## TC-resize-handles-11: Drag a corner resizes width and depth
- **Steps**:
  1. Note S's width and depth in the inspector. Drag a top corner cube outwards diagonally (away from the object), about 10 cm in each direction.
  2. Drag the same corner inwards past the opposite corner.
- **Expected**: Step 1: width and depth grow together and the corner stays under the pointer; the opposite corner (and the faces touching it) doesn't move; the height doesn't change. Sizes in the inspector are whole millimeters, and there's no snapping: no snap guides appear and the size doesn't jump to other objects or 1 cm steps. Step 2: width and depth shrink down to 0.1 cm and stop there; they never become negative or flip.

## TC-resize-handles-12: Shift resizes only the height
- **Steps**:
  1. Hold Shift and drag a top corner cube up about 10 cm.
  2. Without releasing the mouse, release Shift and keep dragging sideways, then press Shift again and drag up and down. Release the mouse.
- **Expected**: Step 1: only the height grows; the bottom stays on the floor; width and depth don't change. Step 2: when Shift is released, width and depth follow the pointer again from where the corner is (it doesn't jump); when Shift is pressed again, only the height changes again, without jumps.

## TC-resize-handles-13: Ctrl/⌘ resizes a corner from the center
- **Steps**:
  1. Hold Ctrl/⌘ and drag a top corner cube 5 cm outwards in each direction.
  2. Hold Ctrl/⌘ and Shift and drag a top corner cube up 5 cm.
  3. Start dragging a corner without keys; mid-drag press Ctrl/⌘, then release it, then release the mouse.
- **Expected**: Step 1: width and depth grow 10 cm each (5 cm on each side), the center of S doesn't move. Step 2: S is on the floor, so the bottom stays at the floor and the top follows the pointer: the height grows 5 cm and S never goes below the floor. Step 3: pressing the key switches to resizing from the center at once; releasing it switches back, and the far faces return to where they were.

## TC-resize-handles-14: One undo per corner drag
- **Steps**:
  1. Drag a corner cube diagonally, then press `Ctrl/⌘ + Z` once.
  2. Drag a corner, switching Shift on and off mid-drag, then press `Ctrl/⌘ + Z` once.
- **Expected**: Each single undo restores S's size and position from before that drag.

## TC-resize-handles-15: Axes that can't be resized don't change
- **Preconditions**: a wood sheet W lying flat (its thickness is the height), and a second wood sheet V standing up (its thickness is the depth).
- **Steps**:
  1. Select W, drag a corner cube diagonally; then hold Shift and drag a corner cube up.
  2. Select V, drag a corner cube diagonally; then hold Shift and drag a corner cube up.
- **Expected**: Step 1: width and depth change; with Shift nothing happens (the thickness stays the same). Step 2: only the width changes on a plain drag (the thickness stays the same); with Shift the height changes.

## TC-resize-handles-16: Where corner handles aren't shown
- **Steps**:
  1. Select a telescopic rail, then a measuring tape.
  2. Group two shapes (`Ctrl/⌘ + G`) and select the group.
  3. Select S and turn the moving mode on (`M`).
- **Expected**: Step 1 and 2: no corner cubes (the face spheres show as before). Step 3: neither corner cubes nor face spheres are shown.

## TC-resize-handles-17: Clicking a corner never changes the selection
- **Preconditions**: a second shape T placed behind one of S's corners from the camera's point of view.
- **Steps**:
  1. With S selected, click (without dragging) the corner cube that is in front of T.
- **Expected**: S stays selected and nothing changes size.
