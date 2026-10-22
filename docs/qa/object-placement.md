# Object placement (add buttons)

Manual test cases for the placement mode (MLM-44): the toolbar add buttons no longer insert right away; they start a placement (the button looks pressed), an orange dashed outline of the object follows the pointer, and a click inserts the object centered on that point, resting against the floor or the clicked face (snapped to corners, edge midpoints and edges of other objects within 15 px; Alt disables snapping). The measuring tape takes two clicks: its start, then its end along X, Y or Z (the axis line closest to the pointer), with a live length label and a "Longitud (mm)" input in the bottom toolbar. Esc, a right click or clicking the pressed button again cancels. The mode ends after inserting one object. Code: `src/features/editor-3d/interactions/placement/`, `api/placement-commands.ts`, `api/placement-utils.ts`, `core/tape-placement.ts`, `src/features/editor-toolbar/components/add-object-buttons.tsx`, `src/features/editor-toolbar/editor-bottom-toolbar.tsx`. Spec: "Placement mode" in `docs/specs/editor-interactions.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, viewport 2048x1144, default camera, and a scene imported from this JSON (board A: 400 x 400 x 15 mm standing on the floor, centered at x = 0, so its top face is at y = 400 and its front face at z = 7.5):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero 1","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

Read positions in the inspector (X / Elevación / Z, from the left, bottom, back corner) or with "Copiar el JSON de la escena" (`position` is the center).

## TC-object-placement-01: Add button starts the placement, a click on the floor inserts the object
- **Steps**:
  1. Click the "Tablero" add button and move the pointer over empty floor to the right of A.
  2. Click the floor.
  3. Press `Ctrl/⌘ + Z`, then `Ctrl/⌘ + Shift + Z`.
- **Expected**: Step 1: the "Tablero" button looks pressed (`aria-pressed="true"`), the cursor over the 3D view is a crosshair, an orange marker sits on the floor under the pointer and an orange dashed outline of a new board follows it, standing on the floor and centered on the marker. Nothing is added yet (the objects list still has only "Tablero 1"). Step 2: a new board "Tablero 2" appears exactly where the outline was, selected; the outline, marker and pressed style disappear and the cursor goes back to normal. Step 3: undo removes "Tablero 2" in one step, redo restores it.
- **Automation notes**: `startPlacement("wood-sheet")`, mock `placementPointer` `{ axis: null, target: { normal: { axis: "y", direction: 1 }, point } }`, `confirmPlacementPoint()`; assert the new object's position equals `getInsertionPosition`, `selectedObjectIds` is `[newId]`, `placement === null`, `history.past.length` +1.

## TC-object-placement-02: Inserting on the top and on the side of an object
- **Steps**:
  1. Click the "Forma" add button, move the pointer over the middle of A's top face (the thin 15 mm strip at y = 400; zoom in if needed) and click.
  2. Click the "Forma" add button again, move the pointer over the middle of A's front face (away from its edges) and click.
- **Expected**: Step 1: the outline rests on top of A, centered on the pointer point; the shape is inserted with its bottom on A's top (Elevación 40 cm, `box.min.y` = 400). Step 2: the outline sits in front of A, its back face touching A's front face (z = 7.5), centered on the clicked point, never below the floor; the shape is inserted there.
- **Automation notes**: `getInsertionPosition` unit tests for normals `y+` and `z+`; assert `box.min.y === 400` and `box.min.z === 7.5`.

## TC-object-placement-03: Snapping and Alt
- **Steps**:
  1. Click the "Tablero" add button and move the pointer near A's top front right corner (200, 400, 7.5) without being exactly on it.
  2. Hold Alt without moving the pointer, then release it.
  3. With Alt released, click.
- **Expected**: Step 1: the marker jumps onto the corner (within 15 px) and the outline is centered on it. Step 2: with Alt the marker goes back to the raw point under the pointer (face or floor) and the outline follows; releasing Alt snaps it back to the corner, without moving the mouse. Step 3: the board is inserted centered on the corner (its center X is 200).
- **Automation notes**: `findPlacementPointer` with `isSnappingEnabled` true/false returns the corner vs. the raw point.

## TC-object-placement-04: Sky gives no target
- **Steps**:
  1. Click the "Texto" add button and move the pointer above the horizon (the sky).
  2. Click.
  3. Move the pointer back over the floor and click.
- **Expected**: Step 1: no marker and no outline. Step 2: nothing is added and the placement stays active (button still pressed). Step 3: the text is inserted on the floor at the clicked point.
- **Automation notes**: `placementPointer === null` → `confirmPlacementPoint()` is a no-op.

## TC-object-placement-05: Measuring tape with two clicks, along each axis
- **Steps**:
  1. Click the "Cinta métrica" add button, move the pointer to the floor in front of A and click (start).
  2. Move the pointer mostly to the right along the floor, then mostly toward the camera, then straight up.
  3. With the pointer to the right of the start, click.
  4. Repeat with a new tape: start on A's top front left corner (-200, 400, 7.5), move down toward the floor and click on A's bottom front left corner (-200, 0, 7.5).
- **Expected**: Step 1: only a marker on the start; nothing is added; a "Longitud (mm)" input appears, focused, at the right end of the bottom toolbar. Step 2: an orange line goes from the start along X, then along Z, then along Y, never diagonally, with a label like `350mm / 35cm` next to its end. Step 3: a tape is created from the start to the end along X, selected, with its length matching the label; its 0 label is at the start; the input disappears and the mode ends. Step 4: the tape is vertical, 400 mm long (`400mm / 40cm`), its 0 at the top.
- **Automation notes**: `computeTapePlacement` unit tests: axis `x`, `y`, `z`, both directions → rotations `{0,0,0}`, `{0,180,0}`, `{0,0,90}`, `{0,0,270}`, `{0,270,0}`, `{0,90,0}`; `position` is the midpoint. Assert the new object `{ type: "measuring-tape", props: { length } }`.

## TC-object-placement-06: Measuring tape with a typed length
- **Steps**:
  1. Click "Cinta métrica", click a floor point in front of A and move the pointer to the left (along X).
  2. Type `250` (the input is focused) and press Enter.
  3. Start another tape on A's top front right corner, move the pointer down, type `1000`, press Enter.
  4. Start another tape, type `abc`, then `12,5`, then clear the input, then press Esc in the input.
- **Expected**: Step 2: the label shows `250mm / 25cm` while typing and the line is 250 mm long toward the pointer; Enter creates a 250 mm tape going left from the start. Step 3: the tape stops at the floor: 400 mm long, from y = 400 to y = 0. Step 4: `abc` and an empty input fall back to the pointer length; `12,5` shows `12,5mm / 1,25cm`; Esc cancels: no tape, the mode ends.
- **Automation notes**: `setPlacementTypedLength(250)` + `completePlacement()`; the floor clamp in `computeTapePlacement` (`start.y = 400`, `typedLength = 1000`, axis `y` downward → length 400).

## TC-object-placement-07: Zero-length tape and snapping on the tape end
- **Steps**:
  1. Click "Cinta métrica", click A's bottom front left corner (-200, 0, 7.5) and, without moving the pointer, click again.
  2. Move the pointer to the right near A's bottom front right corner (200, 0, 7.5) and click.
- **Expected**: Step 1: the label reads `0mm / 0cm` and the second click adds nothing; the placement stays active. Step 2: the end snaps to the corner; a 400 mm tape along X is created.
- **Automation notes**: `completePlacement()` returns early when `tape.length === 0`.

## TC-object-placement-08: Cancel with Esc, right click or the pressed button
- **Preconditions**: A selected.
- **Steps**:
  1. Click "Tablero", then press Esc.
  2. Click "Tablero", then right click (without dragging) on the floor.
  3. Click "Tablero", then click the "Tablero" button again.
  4. Click "Cinta métrica", click a start on the floor, then right click.
  5. Press Esc again.
- **Expected**: Steps 1–4: the placement ends, nothing is added, no undo step, the button is no longer pressed, A stays selected, and the right-click menu does **not** open on the cancelling right click. Step 5: the selection is cleared (the usual Esc behavior).
- **Automation notes**: `cancelPlacement()`; `use-insert-menu-trigger.ts` checks `isPlacementActive()` on press; Esc order in `useEditorShortcuts`.

## TC-object-placement-09: Switching type and mode exclusivity
- **Steps**:
  1. Click "Tablero", then click "Forma".
  2. Press `M`; then click "Forma"; then press `B`; then click "Forma"; then press `L`.
  3. Turn Medir on, start a measurement on A, then click the "Tablero" add button.
- **Expected**: Step 1: "Forma" is pressed and "Tablero" isn't; the outline is the shape's. Step 2: `M` turns the placement off and the moving mode on; clicking "Forma" turns the moving mode off; same with box selection (`B`) and Medir (`L`). Only one of them is ever active. Step 3: the measurement is cancelled (no guide), Medir turns off and the placement starts.
- **Automation notes**: assert `placement`, `isMovingModeActive`, `isBoxSelectionActive`, `isMeasureToolActive`, `measurement` after each command.

## TC-object-placement-10: Objects can't be selected, renamed or resized while placing
- **Preconditions**: nothing selected.
- **Steps**:
  1. Click A to select it, then click "Cinta métrica".
  2. Click once on A's front face (away from its edges), then double click on that same point.
  3. Press Esc, click "Forma", drag on empty space, then right-drag.
- **Expected**: Step 1: A's resize handles disappear. Step 2: the first click picks the tape start and A's selection doesn't change; the double click adds nothing (a 0 mm tape), doesn't start renaming A in the objects list and the placement stays active. Step 3: the camera orbits and pans; nothing is inserted.
- **Automation notes**: `use-move-interaction.ts` and `scene-object-node.tsx` return early on `isPlacementActive()`.

## TC-object-placement-11: Right-click menu and the measuring tape
- **Steps**:
  1. Right click on the floor in front of A and pick "Cinta métrica" in "Insertar aquí".
  2. Move the pointer to the right and click.
  3. Right click on the floor and pick "Tablero".
  4. Right click on the sky and pick "Cinta métrica"; click a floor point, move and click again.
- **Expected**: Step 1: the menu closes, nothing is added yet, a marker sits on the right-clicked point (the tape start) and the "Cinta métrica" button looks pressed. Step 2: the tape goes from the right-clicked point to the clicked end. Step 3: the board is inserted right away at the clicked point (unchanged behavior). Step 4: with no target the first click picks the start, the second one the end.
- **Automation notes**: spy `editorCommands.startPlacement` and assert `("measuring-tape", { start: target.point })`.
