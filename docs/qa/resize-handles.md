# Resize handles

Manual test cases for resizing objects with the handles in the 3D view, including the resize on both sides with Ctrl/⌘ (task `MLM-41`) and the corner handles (tasks `MLM-49` and `MLM-59`). Code: `src/features/editor-3d/interactions/resize/resize-handle.tsx`, `apply-resize-drag.ts`, `corner-resize-handle.tsx`, `corner-resize-drag.ts`, `corner-resize-axis.ts`, `src/features/editor-3d/api/resize-objects.ts`, `src/features/editor-3d/core/symmetric-resize.ts`. Spec: "Resize handles" in `docs/specs/editor-interactions.md`.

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

## Corner handles (MLM-49, MLM-59)

Preconditions for these cases (unless a case says otherwise): 2048x1144 viewport, moving mode off, a shape S selected (default size, resting on the floor), camera looking at it from above and at an angle so its top face and two side faces are visible.

## TC-resize-handles-10: Corner handles are shown
- **Steps**:
  1. Look at S.
  2. Hover one of its corner cubes, then move the pointer away.
- **Expected**: Step 1: S shows 8 small blue cubes on its corners plus the usual sphere handles at its face centers. The cubes keep the same size on screen when zooming in and out. Step 2: on hover the cube grows a bit and turns darker blue, and the cursor is a diagonal resize arrow; it goes back to normal when the pointer leaves.

## TC-resize-handles-11: Standing wood sheet: vertical drag changes the height, horizontal the width
- **Preconditions**: a wood sheet V added from the toolbar (standing, default rotation) and selected, camera in front of it, slightly from above.
- **Steps**:
  1. Note V's width (Ancho) and height (Alto). Drag its top right corner cube straight up about 10 cm, then release.
  2. Drag the same corner straight to the right about 10 cm, then release.
  3. Drag the top right corner inwards (down) past the bottom of V.
- **Expected**: Step 1: only the height grows; the width and the thickness don't change; the bottom stays on the floor. Step 2: only the width grows; the height stays as it was after step 1; the left face doesn't move. Step 3: the height shrinks down to 0.1 cm and stops there; it never becomes negative or flips.

## TC-resize-handles-12: The axis switches live when the direction changes
- **Preconditions**: V from TC-resize-handles-11 selected.
- **Steps**:
  1. Note V's width and height. Press the top right corner cube, drag up about 10 cm and, without releasing, drag far to the right (so the pointer ends mostly to the right of where it was pressed), then release.
  2. Press the corner again, drag right about 10 cm, then, without releasing, move the pointer back up and well above the press point, then release.
- **Expected**: Step 1: while the pointer is mostly above the press point, the height changes; once it's mostly to the right, the height goes back to its original value and the width changes instead. After release only the width differs from step 1's start. Step 2: the opposite: the width goes back to its value at the press and only the height differs at the end. At no moment do both dimensions differ from the start.

## TC-resize-handles-13: Flat sheet and shapes: one dimension at a time
- **Preconditions**: a wood sheet W lying flat (rotated 90° on X with the inspector's rotation button), and S.
- **Steps**:
  1. Select W, drag a top corner cube in several directions (along each of its visible edges and diagonally), releasing between drags.
  2. Select S and do the same with a top corner cube, then with a bottom one, dragging up and down too.
- **Expected**: Step 1: each drag changes only the width or only the depth of W (the one whose edge on screen is closest to the pointer movement); the thickness never changes. Step 2: each drag changes only one of S's width, height or depth, the one whose edge on screen points most like the pointer movement. The corner opposite the dragged one never moves.

## TC-resize-handles-14: Magnetic snapping on corner drags
- **Preconditions**: S and a second shape T standing next to it, about 5 cm to its right, and a vertical guide line (Medir tool) about 3 cm above S's top.
- **Steps**:
  1. Drag S's top right corner cube to the right towards T.
  2. Drag the same corner up towards the guide line height (in a view where the guide line's plane is crossed).
  3. Drag the corner to the right again holding Alt.
  4. Drag the corner to the right far from any object, slowly.
- **Expected**: Step 1: when the right face gets within 2.5 cm of T's left face it jumps to touch it, and an orange snap guide is shown; the guide disappears on release. Step 2: the top snaps to the guide line within 2.5 cm, with an orange guide. Step 3: no snapping: the size follows the pointer in whole millimeters, no guides. Step 4: the width changes in 1 cm steps.

## TC-resize-handles-15: Modifier keys on corner drags
- **Steps**:
  1. Hold Ctrl/⌘ and drag a top corner cube 5 cm to the right.
  2. Hold Ctrl/⌘ and drag a top corner cube up 5 cm.
  3. Start dragging a corner to the right without keys; mid-drag press Ctrl/⌘, then release it, then release the mouse.
  4. Hold Shift and drag a top corner cube up, then sideways.
- **Expected**: Step 1: only the width grows, 10 cm (5 cm on each side); the center of S doesn't move. Step 2: S is on the floor, so the bottom stays at the floor and only the height grows 5 cm. Step 3: pressing the key switches to resizing from the center at once; releasing it switches back, and the far face returns to where it was. Step 4: same as without Shift: up changes only the height, sideways only the width or depth.

## TC-resize-handles-16: Corner handles on a group
- **Preconditions**: two shapes S and T side by side (T to the right of S, a gap between them) grouped (`Ctrl/⌘ + G`), the group selected.
- **Steps**:
  1. Look at the group.
  2. Drag the group's top right corner cube to the right about 10 cm, then release.
  3. Drag the same corner up about 10 cm, then release.
  4. Drag a corner towards a third object (or guide line) placed nearby.
  5. Hold Ctrl/⌘ and drag a corner to the right.
- **Expected**: Step 1: 8 corner cubes on the corners of the group's box, plus the face spheres. Step 2: the group grows only in width as a single piece, like with its right face sphere (the left face stays; S and T stretch along X, the gap between them scales proportionally); heights don't change. Step 3: only the heights change. Step 4: the moving face snaps with an orange guide as in TC-resize-handles-14. Step 5: same as without the key (the left face stays in place).

## TC-resize-handles-17: One undo per corner drag
- **Steps**:
  1. Drag a corner cube of S up, then press `Ctrl/⌘ + Z` once.
  2. Drag a corner, switching between vertical and horizontal movement several times mid-drag, then press `Ctrl/⌘ + Z` once.
  3. Repeat step 2 on the group of TC-resize-handles-16.
- **Expected**: Each single undo restores the sizes and positions from before that drag.

## TC-resize-handles-18: Where corner handles aren't shown
- **Steps**:
  1. Select a measuring tape.
  2. Group two measuring tapes lying parallel (`Ctrl/⌘ + G`) and select the group.
  3. Select S and turn the moving mode on (`M`).
- **Expected**: Step 1 and 2: no corner cubes (the face spheres show as before). Step 3: neither corner cubes nor face spheres are shown. Telescopic rails show no handles at all: see `docs/qa/telescopic-rail.md`.

## TC-resize-handles-19: Face handles unchanged (regression)
- **Steps**:
  1. Select A and drag its right sphere handle outwards near another object, then with Alt, then with Ctrl/⌘.
- **Expected**: Same as before this change (TC-resize-handles-01 to 09): snapping with orange guides, Alt disables it, Ctrl/⌘ grows both sides.

## TC-resize-handles-20: Clicking a corner never changes the selection
- **Preconditions**: a second shape T placed behind one of S's corners from the camera's point of view.
- **Steps**:
  1. With S selected, click (without dragging) the corner cube that is in front of T.
- **Expected**: S stays selected and nothing changes size.
