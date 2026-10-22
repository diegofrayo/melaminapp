# Resize handles

Manual test cases for resizing objects with the handles in the 3D view, including the resize on both sides with Ctrl/⌘ (task `MLM-41`). Code: `src/features/editor-3d/interactions/resize/resize-handle.tsx`, `src/features/editor-3d/api/resize-objects.ts`, `src/features/editor-3d/core/symmetric-resize.ts`. Spec: "Resize handles" in `docs/specs/editor-interactions.md`.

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
