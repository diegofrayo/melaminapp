# Medir tool and guide lines

Manual test cases for the "Medir" tool (MLM-35, reworked by MLM-38 and MLM-39, including its follow-up "snapping on the second point"): with it on, a click on an object picks a start point (snapped to corners, edge midpoints and edges of visible objects within 15 px, else the face point; Alt disables snapping; over empty space there is no point and a click starts nothing). The distance along one axis, X (width) or Y (height), shows next to the cursor as `<mm>mm / <cm>cm`; holding Shift during a measurement measures along Z (depth) instead and creates a vertical guide at the start's X and the end's Z (MLM-50). The second point can be on an object or in empty space (on the vertical X-Y plane through the start, never below the floor). A second click (or Enter after typing a distance in the bottom toolbar) creates a guide line at the start's Z (during a measurement the second point always takes the start's Z, whatever it snaps to or hits; MLM-39). Since the MLM-39 follow-up the axis is decided from the raw cursor point on the vertical X-Y plane through the start (dominant of its |dx|/|dy|), never from the snapped point, and a snap target (corner, edge midpoint or edge; since the second follow-up of MLM-39 faces no longer count during a measurement) only sets the coordinate along that axis (the other ones are the start's); without a snap target (also over a face) or with Alt it's the raw cursor point on that plane. When that plane is seen edge-on the old rule applies (snap target point at the start's Z, dominant axis of the snapped point; nothing without a snap target): an X measurement creates a vertical dashed black line from the floor up at the measured X (`axis: "y"`, `position.y` 0); a Y measurement creates a horizontal dashed black line, infinite along X, at the measured height (`axis: "x"`). Guides are `guide-line` objects: listed in the objects list as "Guía N", renamable, hideable and deletable, and their position can be edited in the inspector along the axes their orientation allows (MLM-46), but locked otherwise. Code: `src/features/editor-3d/interactions/measure/`, `interactions/point-snapping/`, `api/measure-commands.ts`, `core/measurement.ts`, `objects/guide-line/`, `src/features/editor-toolbar/editor-bottom-toolbar.tsx`. Spec: "Medir tool" and "Guide lines" in `docs/specs/editor-interactions.md`, "Bottom toolbar" in `docs/specs/editor-layout.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, viewport 2048x1144, default camera, and a scene imported from this JSON (board A: 400 x 400 x 15 mm, centered at x = 0, so its bottom front corners are (-200, 0, 7.5) and (200, 0, 7.5)):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero 1","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

Read guide positions with "Copiar el JSON de la escena" (or an export): `position.x` and `position.z` for an `axis: "y"` (vertical) guide, `position.y` and `position.z` for an `axis: "x"` (horizontal) one. A snapped corner of A has z = 7.5; the midpoint of A's thin side edges has z = 0. Since MLM-39 the guide is always at the start's Z (7.5 when the start is a front corner), whichever of the two the second marker sits on.

## TC-measure-tool-01: Toggle, shortcut and mutual exclusion
- **Steps**:
  1. Hover the Medir button (ruler-dimension-line icon: a ruler with a dimension line above it, after the moving mode button) in the top toolbar.
  2. Press `L` with the pointer over the 3D view.
  3. Press `B`, then `L`, then `M`, then `L`.
  4. Click the Medir button.
- **Expected**: Step 1: tooltip "Medir (L): haz clic en dos puntos para medir la distancia y crear una guía". Step 2: the button is pressed (`aria-pressed="true"`) and the cursor over the 3D view is a crosshair. Step 3: `B` turns Medir off and box selection on; `L` turns box selection off and Medir on; same with `M` and the moving mode. Only one of the three is pressed at any time. Step 4: Medir turns off, the cursor goes back to normal.
- **Automation notes**: assert `editorQueries.isMeasureToolActive()`, `isBoxSelectionActive`, `isMovingModeActive` after `keydown` on `window`; assert `aria-pressed` on the three toolbar buttons. Verified in Chrome.

## TC-measure-tool-02: Corner to corner along X creates a vertical guide
- **Preconditions**: Medir on, board A selected before turning it on.
- **Steps**:
  1. Move the pointer near A's top front left corner (-200, 400, 7.5).
  2. Click, then move the pointer near A's top front right corner (200, 400, 7.5).
  3. Click.
  4. Press `Ctrl/⌘ + Z`, then `Ctrl/⌘ + Shift + Z`.
- **Expected**: Step 1: a small sky-blue marker with a white border sits exactly on the corner. Step 2: a "Distancia (mm)" input appears, focused, at the right end of the bottom toolbar; a sky-blue line goes along X from the start to the measured end, a sky-blue dashed vertical line (the guide preview) goes from the floor up through the end, and a dark label below-right of the cursor reads `400mm / 40cm`. Step 3: a dashed black vertical line appears at x = 200, starting at the floor (nothing below it); the objects list gets "Guía 1", A is still selected, the preview, label and input disappear and Medir stays on. Step 4: undo removes "Guía 1" (one step), redo restores it.
- **Automation notes**: drive `startMeasurement()` / `completeMeasurement()` with a mocked `measurePointer`; assert the new object `{ type: "guide-line", props: { axis: "y" }, position: { x: 200, y: 0, z: 7.5 } }`, `selectedObjectIds` unchanged, `history.past.length` +1. Unit test `computeMeasurement` and `formatMeasurementDistance(400) === "400mm / 40cm"`. Verified in Chrome (MLM-38): `400mm / 40cm`, guide `{ axis: "y", x: 200, y: 0, z: 7.5 }`.
## TC-measure-tool-03: Corner to corner along Y creates a horizontal guide; without Shift the axis is X or Y, never Z
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner (-200, 0, 7.5) and move the pointer to A's top front left corner (-200, 400, 7.5).
  2. Click.
  3. Start again on A's bottom front right corner; move the pointer mostly to the right, then mostly up, then over A's back face / toward the camera (a change in depth only).
  4. Press Esc.
- **Expected**: Step 1: the measured line is vertical, the label reads `400mm / 40cm`, the guide preview is a horizontal dashed line along X at the top of A. Step 2: a dashed black line along X (spanning the whole scene) is created at height 400, at the start's Z (7.5), also if the second marker snapped to the edge midpoint (z = 0) or a back corner (z = -7.5). Step 3: mostly right (of the raw cursor on the start's plane) → the measured line is along X and the preview vertical; mostly up → the line turns vertical and the preview horizontal at the pointer's height; a depth-only move never changes the distance and the measured line is never along Z or diagonal. Step 4: cancelled, no guide.
- **Automation notes**: `computeMeasurement` unit tests: `|dy| > |dx|` → axis `y`, a tie → `x`, `dz` ignored (`pointer {x:10,y:0,z:2000}` → distance 10); guide `{ axis: "x", position: { x: end.x, y: end.y, z: start.z } }` for Y and `{ axis: "y", position: { x: end.x, y: 0, z: start.z } }` for X (a pointer at another Z never changes the guide's Z). Verified in Chrome (MLM-38): `400mm / 40cm`, guide `{ axis: "x", y: 400 }`.
## TC-measure-tool-04: Typed distance with Enter
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner and move the pointer to the right of A (mostly along X).
  2. Type `250` (the input is already focused) and press Enter.
  3. Click A's bottom front left corner again, move the pointer straight up above A over empty space, type `250`, press Enter.
- **Expected**: Step 2: the label reads `250mm / 25cm` while typing, the measured line is 250 mm long toward the pointer whatever the pointer distance; Enter creates a vertical guide at x = 50 (-200 + 250). Step 3: a horizontal guide along X at y = 250, at the start's Z. The input disappears each time; Medir stays on.
- **Automation notes**: `setMeasurementTypedDistance(250)` then `completeMeasurement()`; assert `{ axis: "y", position.x: 50 }` and `{ axis: "x", position.y: 250 }`. Verified in Chrome (MLM-38): step 3 label `250mm / 25cm`, guide at y = 250.
## TC-measure-tool-05: Typed distance with a canvas click, decimals and invalid text
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner, move the pointer far to the left of A, type `100` and click on the canvas.
  2. Start another measurement from the same corner toward A's bottom front right corner and type `abc`, then `-5`, then `12,5`, then `12.5`, then clear the input.
  3. Press Esc in the input.
- **Expected**: Step 1: a vertical guide is created at x = -300 (100 mm toward the pointer, Decision 13), not where the pointer is. Step 2: `abc` and `-5` show the pointer distance (`400mm / 40cm`); `12,5` and `12.5` show `12,5mm / 1,25cm`; empty goes back to the pointer distance. Step 3: no guide, input gone, Medir on.
- **Automation notes**: unit test the input parser (comma/dot decimals, `<= 0`, non-numbers → `null`). Verified in Chrome: `abc`/`-5` fall back, `12,5` → `12,5mm / 1,25cm`.

## TC-measure-tool-06: Cancel with Esc or right click, and Esc order
- **Preconditions**: Medir on, A selected.
- **Steps**:
  1. Start a measurement, press Esc in the focused input. Start another one, press Tab to leave the input, and press Esc.
  2. Start a measurement and right click (no drag) on the canvas.
  3. Right click again (no measurement in progress).
  4. Close the menu, press Esc, then Esc again.
- **Expected**: Step 1: both times the measurement is cancelled: no guide, no undo step, Medir stays on. Step 2: same, and no context menu opens. Step 3: the context menu opens (selection actions + "Insertar aquí" list, with no "Guía" entry). Step 4: the first Esc turns Medir off, the second clears the selection.
- **Automation notes**: assert `getMeasurement() === null`, objects and `history.past.length` unchanged, no `[role=menu]` after the cancelling right click. Verified in Chrome.

## TC-measure-tool-07: Clicks don't select, move or resize
- **Preconditions**: A selected, Medir on.
- **Steps**:
  1. Look at A.
  2. Click on A's face, then press Esc in the input.
  3. Click on empty floor (no object under the pointer).
  4. Double click on A.
  5. Left drag, then right drag on the canvas.
- **Expected**: Step 1: no resize handles (selection box still shown). Step 2: the click starts a measurement (input appears); A stays selected and doesn't move. Step 3: nothing happens (no marker, no input; a measurement only starts on an object); A stays selected. Step 4: no rename starts in the objects list. Step 5: left drag orbits, right drag pans; neither starts or completes a measurement.
- **Automation notes**: `handlePointerMissed` and `useMoveInteraction.handleClick` are no-ops with the tool on; assert `selectedObjectIds` unchanged and `renamingObjectId === null`.

## TC-measure-tool-08: Alt disables snapping
- **Preconditions**: Medir on.
- **Steps**:
  1. Move the pointer within ~10 px of A's bottom front left corner; hold Alt; release Alt.
  2. Click with Alt held, move right and look at the label.
- **Expected**: Step 1: the marker jumps to the corner without Alt, leaves it (face point under the pointer, or no marker when the pointer is off A) with Alt, and jumps back on release without moving the mouse. Step 2: the start is the unsnapped point (the distance to A's other corner is not exactly 400).
- **Automation notes**: before the first click `findPointerTarget({ isSnappingEnabled: false, emptySpaceFallback: { type: "none" } })` returns kind `face` or `null`; during a measurement Alt ignores faces too (raw cursor point on the start's plane, see TC-measure-tool-27); dispatch `keydown`/`keyup` Alt on `window` and assert `measurePointer` changes.

## TC-measure-tool-09: Switching mode mid-measurement
- **Preconditions**: Medir on.
- **Steps**:
  1. Start a measurement (the input has the focus) and type `b`.
  2. Click the box selection button in the top toolbar.
- **Expected**: Step 1: `b` goes into the input (falls back to the pointer distance), box selection doesn't turn on. Step 2: the measurement is cancelled (input gone), Medir turns off and box selection on; no guide.
- **Automation notes**: `setBoxSelectionActive(true)` clears `measurement`, `measurePointer` and `isMeasureToolActive`. Verified in Chrome.

## TC-measure-tool-10: Guides in the objects list and the inspector
- **Preconditions**: one guide "Guía 1" created with Medir; Medir off.
- **Steps**:
  1. Click "Guía 1" in the objects list.
  2. With the pointer over the 3D view press an arrow key, `Ctrl/⌘ + D`, `Ctrl/⌘ + G`, `Ctrl/⌘ + C`.
  3. Double click the row, type "Eje frontal", Enter.
  4. Click the eye icon of the row, then again.
  5. Press Supr, then `Ctrl/⌘ + Z`.
  6. Drag the row into a category.
- **Expected**: Step 1: the row shows the ruler-dimension-line icon (the same as the Medir button; a measuring tape row keeps the plain ruler icon); the guide turns sky blue and thicker; the properties column shows the header (ruler-dimension-line icon + name), "Posición" with only the guide's two movable fields (see TC-measure-tool-31) and "Acciones" with "Ocultar" and "Eliminar" (full width), no Propiedades/Rotación; no selection box, dimensions or resize handles in the 3D view. Step 2: nothing changes and no undo step is added. Step 3: the row reads "Eje frontal". Step 4: the line disappears and comes back. Step 5: the guide is removed (one undo step) and undo restores it. Step 6: the guide moves into the category.
- **Automation notes**: commands `nudgeObjects`, `duplicateObjects`, `groupObjects`, `copyObjects` with only a guide id leave `objects` and `history.past` unchanged. Verified in Chrome (inspector, rename, delete + undo, keys don't move it).

## TC-measure-tool-11: Mixed selection with guides
- **Preconditions**: a guide and board A in the scene.
- **Steps**:
  1. Press `Ctrl/⌘ + A`; look at the inspector.
  2. Press the right arrow.
  3. Press `M` and drag A to a new place.
  4. Press `Ctrl/⌘ + A`, `Ctrl/⌘ + D`.
  5. Right click on empty space.
- **Expected**: Step 1: "Agrupar" is not offered (only one non-guide object), "Duplicar" is; position/rotation apply to A only. Step 2: only A moves 10 mm. Step 3: only A moves; the guide stays. Step 4: only A is duplicated. Step 5: the selection actions show no "Agrupar".
- **Automation notes**: `excludeGuideIds` filtering; assert guide positions unchanged. Verified in Chrome.

## TC-measure-tool-12: Guides are excluded from placement, picking, box selection and snapping
- **Steps**:
  1. Create a guide far to the right of A (e.g. at x = 2000). Right click on the sky and pick "Tablero" in "Insertar aquí" (since MLM-44 the add buttons insert at a clicked point instead).
  2. With Medir off, click exactly on a guide over empty floor; then click where a guide crosses A.
  3. Turn box selection on and drag a rectangle over a guide only.
  4. Drag A (moving mode) along a guide; start a Medir measurement on A and move the pointer over a guide in empty space.
  5. Open the add buttons and the right-click "Insertar aquí" list.
- **Expected**: Step 1: the new board spawns next to A as if the guide didn't exist. Step 2: clicking the guide selects nothing (clears the selection); clicking where it crosses A selects A. Step 3: nothing is selected. Step 4: since MLM-48 A snaps to the guide line when one of its faces gets within 25 mm of it (see TC-measure-tool-34); the Medir marker stays on the measuring plane under the cursor, not on the guide. Step 5: no "Guía" entry in either.
- **Automation notes**: `getObjectBoxes` excludes guides (they snap through `getGuideSnapPlanes` instead); `getCreatableObjectDefinitions()` has no `guide-line`; the line has a no-op `raycast`.

## TC-measure-tool-13: Scene file: export, import, local draft and validation
- **Steps**:
  1. Create two guides (one vertical, one horizontal at y = 400), export the scene, start a new scene and import the exported file.
  2. Reload the page.
  3. Import a file with board A plus five `guide-line` objects: (a) `props: { "axis": "x" }`, `"groupId": "g1"` (and a group `g1`), `"position": { "x": 10, "y": 500, "z": 300 }`, `"rotation": { "x": 90, "y": 180, "z": 270 }`; (b) `props: { "axis": "y" }`, `"position": { "x": -300, "y": 250, "z": 20 }`; (c) `props: { "axis": "z" }`; (d) `props: {}`, `"position": { "x": -700, "y": -50, "z": 0 }`, `"rotation": { "x": 0, "y": 90, "z": 0 }`; (e) `props: { "axis": "x" }`, `"position": { "x": 0, "y": -50, "z": 100 }`.
  4. Reload the page and copy the scene JSON.
- **Expected**: Step 1: both guides come back with the same id, name, axis and position (the horizontal one keeps y = 400). Step 2: the local draft keeps them. Step 3: (c) is dropped; (a) is a horizontal line at height 500, not in any group; (b) is vertical from the floor at x = -300; (d) gets the default `"y"` and is vertical at x = -700; (e) is a horizontal line on the floor. Step 4: positions (10, 500, 300), (-300, 0, 20), (-700, 0, 0), (0, 0, 100); every guide has `rotation: { x: 0, y: 0, z: 0 }` and `groupId: null`.
- **Automation notes**: `parseSceneDocument` unit tests: `axis: "z"` dropped (`isValidProps`), missing axis filled by `createProps()` (`"y"`), `getGuideLinePosition` (vertical → y 0; horizontal → `max(0, y)`), `groupId` cleared and rotation reset for guides; round trip `serializeSceneFile` → `parseSceneDocument` is identity. Mock local storage for the draft. Verified in Chrome (MLM-38): exactly the positions above, rotation/group reset, same after reload.
## TC-measure-tool-14: Cloud save keeps guides
- **Preconditions**: signed in, an existing cloud project.
- **Steps**:
  1. Create a guide with Medir and save to the cloud (or wait for the autosave).
  2. Open the project in another tab / after clearing local storage.
- **Expected**: The guide is there with the same name, position and axis.
- **Automation notes**: mock the `next-api` cloud-projects client; assert the uploaded scene file contains the `guide-line` object and that `findScene` parses it back. Not verified in a browser yet (no signed-in session); same serialization path as the export.

## TC-measure-tool-15: Bottom toolbar and shortcuts modal
- **Steps**:
  1. With Medir off, look under the 3D view.
  2. Open "Teclado y ratón".
- **Expected**: Step 1: an empty 40 px bar with a top border sits under the 3D view and above nothing else; the 3D view fills the rest with no scrollbars. Step 2: the keyboard list has `L` → "Activar / desactivar la herramienta Medir"; the mouse list has "Clic en dos puntos (Medir)" → "Medir la distancia y crear una guía (Shift: eje Z; Alt: sin imán; Esc o clic derecho: cancelar)"; the Esc row reads "Cancelar el movimiento de esquina o la medición / salir de Medir o de la selección por área / quitar la selección".
- **Automation notes**: `getByRole("toolbar", { name: "Barra de herramientas inferior" })`; render the modal and `getByText` the three strings.

## TC-measure-tool-16: The first point must be on an object
- **Preconditions**: Medir on, the pointer over the 3D view.
- **Steps**:
  1. Move the pointer over empty space (floor with no object, and sky).
  2. Click there.
  3. Move the pointer onto A's face, then near one of its corners.
- **Expected**: Step 1: no marker is shown (the floor is never used). Step 2: nothing happens: no input in the bottom toolbar, no line, no label. Step 3: the marker appears on the face point, then jumps to the corner.
- **Automation notes**: `findPointerTarget` with `emptySpaceFallback: { type: "none" }` returns `null` over empty space; `startMeasurement()` with a `null` `measurePointer` leaves `measurement` `null`. Verified in Chrome (MLM-38), also with Alt held.

## TC-measure-tool-17: Second point in empty space, above the object
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front right corner (200, 0, 7.5).
  2. Move the pointer straight up, well above A, over empty space (also above the horizon of the floor).
  3. Click.
  4. Start again on A's top front left corner and click an empty point to the right of A.
- **Expected**: Step 2: the marker follows the cursor into empty space (it never sticks to the floor), the measured line is vertical and the label grows with the height (e.g. ~`900mm / 90cm`). Step 3: a horizontal guide along X at that height, at z = 7.5 (the start's Z). Step 4: an X measurement and a vertical guide from the floor at the clicked X, at the start's Z.
- **Automation notes**: `findPointerPlanePoint` with the plane z = start.z returns the raw point; `findMeasurePointer` replaces its Z with `start.z` exactly. Verified in Chrome (MLM-38): label `900mm / 90cm`, guide `{ axis: "x", y: 901, z: 7.5 }`.

## TC-measure-tool-18: Never below the floor (pointer and typed distance)
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front right corner and move the pointer below the floor level (toward the bottom of the 3D view, below A), to the right of A.
  2. Press Esc. Click A's top front left corner (y = 400) and move the pointer straight down to ~y = 100 on A's face.
  3. Type `500`.
  4. Press Enter.
- **Expected**: Step 1: the marker stays at y = 0 (on the floor line of the plane), the measurement is along X. Step 2: label `300mm / 30cm`. Step 3: label `400mm / 40cm` (clamped to the start's height), the measured line ends on the floor. Step 4: a horizontal guide at y = 0.
- **Automation notes**: `computeMeasurement({ start: {x:0,y:300,z:0}, pointer: {x:0,y:100,z:0}, typedDistance: 500 })` → distance 300, end y 0, guide y 0. Verified in Chrome (MLM-38): steps 2-4.

## TC-measure-tool-19: Side view: the measuring plane seen edge-on gives no point
- **Preconditions**: Medir on.
- **Steps**:
  1. Click the "RIGHT" face of the view cube (camera along X, looking at the scene from its side).
  2. Click A's bottom front right corner.
  3. Move the pointer over empty space on both sides of A and above it.
  4. Click on empty space.
  5. Press Esc, orbit the camera a little toward the front (so it looks at the board slightly from the front, about 5° or more off the side view), click A's bottom front right corner again and move the pointer straight up over empty space.
  6. Repeat steps 2-3 from the top view ("TOP" face of the view cube).
- **Expected**: Step 3: over empty space there is no marker and no label (the vertical plane through the start is seen edge-on), never a point at or near the camera. Step 4: nothing is created; the measurement stays in progress (Esc cancels it). Step 5: the marker and label come back (e.g. `700mm / 70cm` at 700 mm above the corner). Step 6: same as step 3 (from above, the vertical plane is also seen edge-on).
- **Automation notes**: regression test for the MLM-38 QA round 1 finding: `findPointerTarget` with the `"plane"` fallback returns `null` when the camera's view direction or the ray is within 3° of the plane (`isPlaneSeenEdgeOn`), not only for hits farther than 100 m. Unit-testable with a camera at (3, 0.6, 0.0075) looking at (0, 0.2, 0.0075) and the plane z = 0.0075: `null` for any pointer; at 2° off the plane → `null`, at 4° / 25° / 90° → a point (700 mm above the corner in Chrome). Failed in Chrome in QA round 1 (a guide was created at x ≈ 2797, the camera's X); passed in QA round 2 (commit `5ee4ed1`).

## TC-measure-tool-20: The corner move still uses the floor over empty space
- **Preconditions**: Medir off, moving mode on (`M`), A in the scene.
- **Steps**:
  1. Start a corner move on A's bottom front left corner.
  2. Move the pointer over empty floor away from A and click.
- **Expected**: Step 2: the target marker lands on the floor point under the pointer and A's corner moves there (y = 0), as before MLM-38.
- **Automation notes**: `findPointerTarget` without `emptySpaceFallback` returns kind `"floor"`. Checked in code only in MLM-38 (default parameter unchanged).

## TC-measure-tool-21: The second point keeps the start's Z over faces, back edges and back corners (Y)
- **Preconditions**: Medir on, a scene imported from this JSON instead of the default one (A: a 400 x 400 x 300 mm box, front face at z = 150, back at z = -150; B: a 400 x 200 x 15 mm board behind and to the right of A, front face at z = -492.5):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero A","type":"wood-sheet","props":{"width":400,"height":400,"thickness":300},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"b","name":"Tablero B","type":"wood-sheet","props":{"width":400,"height":200,"thickness":15},"position":{"x":700,"y":100,"z":-500},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

- **Steps**:
  1. Click A's bottom front right corner (200, 0, 150).
  2. Move the pointer up over A's right side face, then near its back right vertical edge, then over its top face, then near the midpoint of its top back edge (0, 400, -150), then near its top back right corner (200, 400, -150).
  3. Click on the top back right corner.
  4. Orbit to a top view and look at the guide.
- **Expected**: Step 2: the second marker follows the height of what it snaps to, but always stays at z = 150 (on the plane of A's front face): side face (faces don't count during a measurement) → the raw cursor point on the plane z = 150 (e.g. (~210, ~150, 150)), back edge → (200, ~250, 150), top face → the raw cursor point on that plane (above y = 400 when the pointer is over the top face from the default camera), back edge midpoint → (200, 400, 150), back corner → (200, 400, 150) (since the MLM-39 follow-up X is always the start's in a Y measurement, so the marker never leaves the vertical line through the start); the dashed preview guide is a horizontal line at the snapped height along A's top front edge, never behind it. The label shows the height (`400mm / 40cm` on the top). Step 3: a horizontal guide `{ axis: "x", y: 400, z: 150 }`. Step 4: the guide runs along A's front face, not its back face.
- **Automation notes**: regression test for MLM-39. Unit test `findMeasurePointer` with a start at z = 150 and a mocked snap target `{ x: 200, y: 400, z: -150 }` (any kind) → `point { x: 200, y: 400, z: 150 }`, `axis: "y"`, and `computeMeasurement({ start: {x:200,y:0,z:150}, pointer: {x:200,y:400,z:-150} }).guide.position.z === 150`. Verified in headless Chrome (MLM-39 QA round 1): markers at z = 150 for every target, guide `{ axis: "x", x: 200, y: 400, z: 150 }`, preview line at z = 150.

## TC-measure-tool-22: The second point keeps the start's Z over another object (X, Alt, typed distance)
- **Preconditions**: Medir on, the scene of TC-measure-tool-21.
- **Steps**:
  1. Click A's bottom front right corner (200, 0, 150), move the pointer near B's bottom front left corner (500, 0, -492.5), then over B's front face (~750, 60) and click.
  2. Click the same start, hold Alt, move over B's front face near (820, 40) and click; release Alt.
  3. Click the same start, move over B's front face, type `250` and press Enter.
  4. Click A's top front right corner (200, 400, 150), move down near A's back right vertical edge at ~y = 100 (z = -150), type `500` and press Enter.
  5. Before any click (no measurement), hover B's corner and B's face; then hover the sky.
- **Expected**: Step 1: the marker sits at (500, 0, 150) (B's corner X, the start's Y and Z; label `300mm / 30cm`), then, over B's face (faces don't count during a measurement), the raw cursor point on the plane z = 150 (its X differs from B's face point under the cursor); the click creates a vertical guide `{ axis: "y", x: <that X>, y: 0, z: 150 }` (in front of A's front face plane, not at B's depth). Step 2: the marker is the raw cursor point on the plane z = 150 (not B's face point, so its X differs from B's face point under the cursor); a vertical guide at that X, z = 150. Step 3: label `250mm / 25cm`; a vertical guide `{ x: 450, z: 150 }`. Step 4: label `300mm / 30cm` before typing, `400mm / 40cm` after (clamped at the floor); a horizontal guide `{ axis: "x", y: 0, z: 150 }`. Step 5: the marker sits on B at B's own Z (z = -492.5, e.g. (500, 200, -492.5) on its top left corner); over the sky there is no marker.
- **Automation notes**: drive `findPointerTarget` mocks returning targets at z = -492.5 with `startZ = 150` and assert `measurePointer.z === 150`; with `startZ = null` assert the target's own Z. Verified in headless Chrome (MLM-39 QA round 1): all guides at z = 150, before the first click markers at B's Z, no marker over the sky.

## Second-point snapping (MLM-39 follow-up)

TC-measure-tool-23 to 29 use this scene instead of the default one (A: 400 x 400 x 15 at x -200..200; C: a small 100 x 100 board up and to the right of A, x 250..350, y 500..600; D: a board at x 800..1200; B: a board far behind, front face at z = -1492.5, x 100..500; E: a 600 x 800 back panel at z ≈ -400, x -1200..-600; F: a 400 mm deep side panel at x -600..-585, front edge at z = 7.5, 800 tall). All front faces of A, C, D and F's front edge are at z = 7.5.

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"A","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"c","name":"C","type":"wood-sheet","props":{"width":100,"height":100,"thickness":15},"position":{"x":300,"y":550,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"d","name":"D","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":1000,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"b","name":"B","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":300,"y":200,"z":-1500},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"e","name":"E back","type":"wood-sheet","props":{"width":600,"height":800,"thickness":15},"position":{"x":-900,"y":400,"z":-400},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"f","name":"F side","type":"wood-sheet","props":{"width":15,"height":800,"thickness":400},"position":{"x":-592.5,"y":400,"z":-192.5},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

## TC-measure-tool-23: A short downward measurement stays vertical
- **Preconditions**: Medir on, the scene above, default camera.
- **Steps**:
  1. Click A's top front right corner (200, 400, 7.5).
  2. Move the pointer down along A's right edge to y ≈ 350, then slightly right of the edge into empty space (x ≈ 230, y ≈ 350), then to x ≈ 260, y ≈ 330.
  3. Move it back onto the edge at y ≈ 350 and click.
  4. Start again on the same corner and move the pointer just ~10 px below it.
- **Expected**: Step 2: the label reads `50mm / 5cm` on the edge with the marker on the edge (200, 350, 7.5); off the edge the measurement stays vertical (the marker keeps x = 200 while snapped to the edge; with no target nearby it is the raw cursor point, e.g. (260, 330, 7.5) → `70mm / 7cm`, still vertical because |dy| > |dx|). Never an X measurement. Step 3: a horizontal guide `{ axis: "x", x: 200, y: 350, z: 7.5 }`. Step 4: within 15 px of the start the marker snaps back to the start (`0mm / 0cm`) and a click creates nothing; a shorter distance needs zooming in, Alt or a typed distance (at the default camera 50 mm ≈ 23 px).
- **Automation notes**: `findMeasurePointer` with a start (200, 400, 7.5), a raw plane point (230, 350) and an edge target (200, 340, 7.5) → `axis: "y"`, `point (200, 340, 7.5)`. Verified in headless Chrome (MLM-39 QA round 2): `50mm / 5cm`, guide y = 350; 10 px below the start → `0mm / 0cm`.

## TC-measure-tool-24: A sideways snap never flips a vertical measurement to X
- **Preconditions**: Medir on, the scene above.
- **Steps**:
  1. Click A's top front right corner (200, 400, 7.5).
  2. Move the pointer up near C's bottom left corner (250, 500), its top left corner (250, 600), its top edge midpoint (300, 600), then above it into empty space.
  3. Click near C's top left corner.
- **Expected**: Step 2: the measurement stays vertical; the marker takes C's height but A's X: (200, 500, 7.5) `100mm / 10cm`, (200, 600, 7.5) `200mm / 20cm` (also at the edge midpoint); over empty space it follows the cursor. Step 3: a horizontal guide `{ axis: "x", x: 200, y: 600, z: 7.5 }`.
- **Automation notes**: `findMeasurePointer` with a mocked corner target (250, 600, 7.5) and a raw point that is mostly vertical → `point (200, 600, 7.5)`, `axis "y"`. Before the fix the snapped point decided the axis. Verified in headless Chrome (MLM-39 QA round 2).

## TC-measure-tool-25: A far snap only gives its height
- **Preconditions**: Medir on, the scene above.
- **Steps**:
  1. Click D's bottom front left corner (800, 0, 7.5).
  2. Move the pointer onto B's top front left corner (100, 400, -1492.5), then its top right corner (500, 400, -1492.5), far behind (on screen roughly above D's corner).
  3. Hold Alt without moving, release it, then click B's top right corner.
- **Expected**: Step 2: vertical measurement, marker at (800, 400, 7.5), label `400mm / 40cm` for both corners (the raw cursor point on D's plane is around y ≈ 744, x 744..972, so the axis is Y; before the fix the snapped point flipped it to X). Step 3: with Alt the marker jumps to the raw cursor point on the plane (≈ (860, 744, 7.5), `744mm / 74,4cm`) and back on release; the click creates `{ axis: "x", x: 800, y: 400, z: 7.5 }`.
- **Automation notes**: same as TC-measure-tool-24 with a target at another Z. Verified in headless Chrome (MLM-39 QA round 2).

## TC-measure-tool-26: X measurements are symmetric
- **Preconditions**: Medir on, the scene above.
- **Steps**:
  1. Click A's top front left corner (-200, 400, 7.5).
  2. Move the pointer to C's bottom left corner (250, 500), then its bottom right corner (350, 500); click on the bottom left one.
- **Expected**: Step 2: X measurement, the marker takes C's X but the start's height: (250, 400, 7.5) `450mm / 45cm`, (350, 400, 7.5) `550mm / 55cm`. The click creates a vertical guide `{ axis: "y", x: 250, y: 0, z: 7.5 }`.
- **Automation notes**: `findMeasurePointer` with a mostly horizontal raw point and a target (250, 500, 7.5) → `point (250, 400, 7.5)`, `axis "x"`. Verified in headless Chrome (MLM-39 QA round 2).

## TC-measure-tool-27: Alt gives the raw cursor point on the start's plane
- **Preconditions**: Medir on, the scene above.
- **Steps**:
  1. Click A's bottom front right corner (200, 0, 7.5), hold Alt.
  2. Move the pointer a few px off A's top right corner, then over A's right edge area, then into empty space above A at about (210, 550), and click; release Alt.
- **Expected**: Step 2: no snapping at all, faces included: the marker sits exactly under the cursor on the plane z = 7.5 (e.g. (210, 396, 7.5) `396mm / 39,6cm` near the corner, (210, 550, 7.5) `550mm / 55cm`), the measurement is vertical. The click creates a horizontal guide at y ≈ 550, z = 7.5.
- **Automation notes**: `findMeasurePointer({ isSnappingEnabled: false, ... })` never calls `findPointerTarget` during a measurement. Verified in headless Chrome (MLM-39 QA round 2).

## TC-measure-tool-28: Plane seen edge-on falls back to the snapped target
- **Preconditions**: Medir on, the default one-board scene (A only).
- **Steps**:
  1. Click the "RIGHT" face of the view cube; click A's bottom front right corner.
  2. Move the pointer up over A, then over empty space above it, then click empty space.
  3. Press Esc; click the "TOP" face of the view cube and repeat.
  4. Orbit ~4° off the side view, start on the same corner and move straight up over empty space to ~700 mm.
- **Expected**: Step 2: near A's corners/edges the marker is A's snapped point at z = 7.5 and the axis is the dominant one of that point (from the side, A's edges are seen end-on, so it can be an X measurement such as (-200, 256, 7.5) `400mm / 40cm`, as before the follow-up); over A's face away from its edges, over empty space or with Alt there's no marker and the click creates nothing (the measurement stays in progress). Step 3: same rule from the top: a target gives a point (e.g. (200, 400, 7.5) `400mm / 40cm`) and a click on it creates a guide; no target → nothing. Step 4: the raw point works again (≈ (188, 700, 7.5), `700mm / 70cm`, vertical).
- **Automation notes**: `findPointerPlanePoint` returns `null` within 3° → `findMeasurePointer` returns the snap target point (`findPointerSnapTarget`, no faces) at `start.z` with `axis: null`. Verified in headless Chrome (MLM-39 QA round 2).

## TC-measure-tool-29: A far edge behind the measuring plane still snaps the height
- **Preconditions**: Medir on, the scene above, snapping on, default camera.
- **Steps**:
  1. Click F's top front right corner (-585, 800, 7.5).
  2. Move the pointer down inside the "cabinet" to the screen points of (-700, 600), (-700, 400) and (-700, 200) on the plane z = 7.5; then hold Alt at (-700, 400).
- **Expected**: Step 2: from the default camera, E's face is mostly hidden behind F and the screen point of (-700, 400) is ~5 px from E's left vertical edge (x = -1200, z = -407.5), so it's an **edge** snap (not a face): the marker is at (-585, 472), (-585, 229) and (-585, 0), i.e. `571mm / 57,1cm` at (-700, 400). Edges, corners and edge midpoints at any depth still snap along the measured axis (user decision "option 1" only removed faces), so this result is the same before and after the MLM-39 second follow-up. With Alt the marker is the cursor's point (-700, 400, 7.5), `400mm / 40cm`.
- **Automation notes**: the snap comes from `findPointerSnapTarget` (edge kind) at a 5 px screen distance. Observed in headless Chrome (MLM-39 QA round 2 and the developer's check of the second follow-up, both with the same values).

## TC-measure-tool-30: Faces don't count during a measurement
- **Preconditions**: Medir on, snapping on, default camera, a scene imported from this JSON (A as in the default scene; W: a 3000 x 2000 wall far behind, front face at z = -1492.5, x 0..3000):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"A","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"w","name":"W","type":"wood-sheet","props":{"width":3000,"height":2000,"thickness":15},"position":{"x":1500,"y":1000,"z":-1500},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

- **Steps**:
  1. Before any click, hover W's face away from its edges (canvas point (1150, 300)).
  2. Click A's top front right corner (200, 400, 7.5).
  3. Move the pointer over W's face, away from its edges and corners, to the right of A (at 2048x1144, canvas points (1150, 300), (1200, 450), (1150, 200)), then click at (1200, 450).
- **Expected**: Step 1: the marker sits on W's face point at its own Z, (360, 641, -1492.5): faces still count before the first click. Step 3: the marker is the raw cursor point on the plane z = 7.5, not W's face point: (893, 881, 7.5) `693mm / 69,3cm`, (1001, 659, 7.5) `801mm / 80,1cm`, (873, 1029, 7.5) `673mm / 67,3cm` (X measurements). The click creates a vertical guide `{ axis: "y", x: 1001, y: 0, z: 7.5 }`. Before the fix (commit `8fc39c1`) W's face set X at its own depth: (360, 400) `160mm`, (550, 400) `350mm`, (327, 400) `127mm`, guide at x = 550.
- **Automation notes**: `findMeasurePointer` during a measurement only asks `findPointerSnapTarget` (no faces); with a face under the pointer and no snap target it returns the raw plane point. Verified in headless Chrome at 2048x1144 (MLM-39 second follow-up, values above, old values with the previous commit).

## TC-measure-tool-31: Edit a vertical guide's position (MLM-46)
- **Preconditions**: Medir on, the default scene; click A's bottom front right corner (200, 0, 7.5), move right along X and type `300` + Enter, so a vertical guide "Guía 1" is at (500, 0, 7.5); turn Medir off (`L`).
- **Steps**:
  1. Click "Guía 1" in the objects list.
  2. In "Posición", set X to `800` and press Tab; set Z to `-200` and press Tab.
  3. Copy the scene JSON.
  4. Press `Ctrl/⌘ + Z` twice, then `Ctrl/⌘ + Shift + Z` twice.
- **Expected**: Step 1: "Posición" sits between the header and "Acciones" and shows exactly two fields, X `500` and Z `7.5` (mm, with the cm hint), no Elevación field, and below them the grey text "Guía vertical: se mueve en X y Z."; there are still no Propiedades or Rotación sections. Step 2: after each edit the dashed line jumps to the new X, then to the new depth, and stays a vertical line starting on the floor; the fields show `800` and `-200`. Step 3: the guide has `"axis":"y"` and `position` `{ "x": 800, "y": 0, "z": -200 }`. Step 4: the first undo puts Z back to `7.5`, the second X back to `500` (fields and line follow); redo reapplies both.
- **Automation notes**: `editorCommands.moveGuideLine(id, { x: 800 })` changes only `position.x`; `moveGuideLine(id, { y: 300 })` on a vertical guide does nothing and adds no undo step.

## TC-measure-tool-32: Edit a horizontal guide's position (MLM-46)
- **Preconditions**: Medir on, the default scene; click A's bottom front right corner, move up along Y and type `250` + Enter, so a horizontal guide "Guía 1" is at height 250, z = 7.5; turn Medir off.
- **Steps**:
  1. Click "Guía 1" in the objects list.
  2. Set Elevación to `600` and press Tab; set Z to `100` and press Tab.
  3. Set Elevación to `-50` and press Tab.
  4. Click in Elevación and press the down arrow key several times quickly, then press `Ctrl/⌘ + Z` once.
  5. Copy the scene JSON.
- **Expected**: Step 1: "Posición" shows exactly two fields, Elevación `250` and Z `7.5`, no X field, and the grey text "Guía horizontal: se mueve en elevación y Z.". Step 2: the line moves up to 600 mm, then forward to z = 100, and keeps running across the whole scene along X. Step 3: the value is clamped to `0` and the line lies on the floor (drawn just above the grid, no flicker). Step 4: the line steps down with each press; the single undo restores the value from before the presses (rapid edits of the same field merge into one undo step). Step 5: the guide has `"axis":"x"`, its `position.y` and `position.z` match the fields and its `position.x` is unchanged.
- **Automation notes**: `moveGuideLine(id, { y: -50 })` stores `y: 0` (`getGuideLinePosition`); `moveGuideLine(id, { x: 999 })` on a horizontal guide does nothing.

## TC-measure-tool-33: Guide position stays single-selection only (MLM-46)
- **Preconditions**: the default scene plus a vertical and a horizontal guide made with Medir; Medir off.
- **Steps**:
  1. Select both guides in the objects list (Ctrl/⌘ + click).
  2. Select a guide and board A together.
  3. Select a single guide, change its X or Elevación, reload the page.
- **Expected**: Step 1: no "Posición" section for the guides (multiple selection is unchanged). Step 2: "Posición" and the other sections apply only to A; editing them never moves the guide. Step 3: after the reload (local draft) the guide is still at the edited position.
- **Automation notes**: the multiple-selection inspector filters guides out with `isGuideObject`, unchanged by MLM-46.

## Snapping to guide lines (MLM-48)

Moving an object (moving mode, `M`) or dragging a resize handle (moving mode off) snaps the dragged faces to visible guides within 25 mm: a vertical guide pulls the left/right faces to its X, a horizontal one the bottom/top faces to its height, and a depth guide (a vertical guide created by a Z measurement, MLM-50) the front/back faces to its Z. Otherwise the guide's Z never counts, and a guide pulls an object however far away it is on the other axes. While snapped, the guide is drawn orange and thicker. Spec: "Snapping to guide lines" under "Guide lines" in `docs/specs/editor-interactions.md`.

Preconditions for TC-measure-tool-34 to 39 (unless a case says otherwise): signed out, new project, viewport 2048x1144, default camera, and this scene imported (board A 400 x 400 x 15 mm centered at x = 0, so its faces are at x = -200 / 200 and y = 0 / 400; board B 400 x 400 x 15 mm with its left face at x = 520; a vertical guide G1 at x = 500, a horizontal guide G2 at height 600, a vertical guide G3 at x = -700 three meters behind, z = -3000, and a hidden vertical guide G4 at x = -300):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero A","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"b","name":"Tablero B","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":720,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"g1","name":"Guía 1","type":"guide-line","props":{"axis":"y"},"position":{"x":500,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"g2","name":"Guía 2","type":"guide-line","props":{"axis":"x"},"position":{"x":0,"y":600,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"g3","name":"Guía 3","type":"guide-line","props":{"axis":"y"},"position":{"x":-700,"y":0,"z":-3000},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false},
{"id":"g4","name":"Guía 4","type":"guide-line","props":{"axis":"y"},"position":{"x":-300,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":true}]}
```

Read positions and sizes in the inspector of the selected board, or with "Copiar el JSON de la escena".

## TC-measure-tool-34: Moving on the floor snaps a face to a vertical guide
- **Preconditions**: the scene above, minus board B (delete it), A selected, moving mode on (`M`).
- **Steps**:
  1. Drag A slowly to the right, keeping it at the same depth, until its right face is close to G1; stop there without releasing.
  2. Keep dragging right a little (less than 25 mm), then further, until A's right face is clearly past G1.
  3. Keep dragging until A's left face gets close to G1; release there.
  4. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: once the right face is within 25 mm of G1, A jumps so its right face sits exactly on the guide (A's X is `300`, width unchanged) and G1 turns orange and thicker; no orange outline is drawn on A. Step 2: A stays stuck to G1 for small movements; once the face is more than 25 mm past it, A follows the pointer again (10 mm grid) and G1 goes back to black. Step 3: A's left face snaps onto G1 (X `700`), G1 is orange; after the release G1 is black again and A stays at X `700`. Step 4: one undo brings A back to X `0`.
- **Automation notes**: `snapEdges` with `planes: [{ axis: "x", value: 500, objectId: "g1" }]` returns a `kind: "plane"` guide and the X offset; `useIsSnapTarget("g1")` is true while the drag is snapped.

## TC-measure-tool-35: Moving up and down snaps to a horizontal guide
- **Preconditions**: the scene above, A selected, moving mode on.
- **Steps**:
  1. Hold Shift and drag A up slowly until its top face is close to G2 (height 600).
  2. Keep dragging up until its bottom face is close to G2; release.
- **Expected**: Step 1: A's top face snaps to 600 (A's Y `400`, its bottom at 200) and G2 turns orange. Step 2: A's bottom face snaps to 600 (Y `800`) with G2 orange; G2 goes back to black after the release. G1 and G3 never turn orange during a vertical move (only Y is snapped).

## TC-measure-tool-36: Resize handles snap to guides (also with Ctrl/⌘)
- **Preconditions**: the scene above, minus board B, moving mode off; select A.
- **Steps**:
  1. Drag A's right width handle to the right until the face is close to G1; release.
  2. Press `Ctrl/⌘ + Z`. Hold Ctrl (or ⌘) and drag the right width handle again close to G1; release.
  3. Press `Ctrl/⌘ + Z`. Drag A's top height handle up close to G2; release.
- **Expected**: Step 1: the right face snaps onto G1 while G1 is orange; after the release A is 700 mm wide, from x = -200 to 500. Step 2: the right face snaps onto G1 and the left face moves the same distance the other way: A is 1000 mm wide, from -500 to 500, centered at 0. Step 3: the top face snaps onto G2 (G2 orange): A is 600 mm high, bottom still on the floor. Each resize is one undo step.

## TC-measure-tool-37: Guides pull at any distance, never on Z
- **Preconditions**: the scene above, minus board B, A selected, moving mode on. Orbit the camera so A and G3 (3 m behind A, at x = -700) are both visible.
- **Steps**:
  1. Drag A to the left, keeping it in front (z ≈ 0), until its left face is close to x = -700.
  2. Drag A back toward the middle and then straight backwards (toward z = -3000) and past it, keeping its X away from every guide.
  3. Drag A's left face across x = -300 (the hidden G4) slowly.
- **Expected**: Step 1: A's left face snaps to G3's X (A's X `-500`) even though G3 is 3 m behind it; G3 turns orange. Step 2: no guide turns orange and A never jumps to z = -3000 (front and back faces don't snap to a guide's Z); it moves on the 10 mm grid. Step 3: nothing snaps to the hidden G4 (no jump, no orange); show G4 from the objects list and repeat: now A snaps to x = -300 and G4 turns orange.

## TC-measure-tool-38: The closest target wins; Alt disables guide snapping
- **Preconditions**: the scene above (B's left face at x = 520, 20 mm right of G1), A selected, moving mode on.
- **Steps**:
  1. Drag A slowly to the right until its right face is a few millimeters before G1 (x ≈ 495).
  2. Keep going slowly until the right face is between G1 and B (x ≈ 515).
  3. Hold Alt and drag A's right face across G1 again.
- **Expected**: Step 1: A snaps to G1 (right face at 500, G1 orange, no orange outline on B). Step 2: A snaps to B instead (right face at 520, touching B, orange contact outline between A and B, G1 black). Step 3: no snapping at all (no jump, G1 stays black, no outline), A follows the pointer to the millimeter.

## TC-measure-tool-39: Multiple selections and groups snap by their outer faces; guides stay locked
- **Preconditions**: the scene above, minus board B; right click the floor to the left of A and insert a board C ("Insertar aquí" → "Tablero"), so the selection A + C spans from C's left face to A's right face. Moving mode on.
- **Steps**:
  1. Select A and C (Ctrl/⌘ + click), drag them to the right until A's right face is near G1; release.
  2. Group A and C, select the group, turn the moving mode off and drag the group's right width handle close to G1.
  3. Select G1 in the objects list and try to drag it in the 3D view; press the arrow keys.
- **Expected**: Step 1: the whole selection snaps so A's right face (the selection's right face) sits on G1, G1 orange; the inner faces never snap. Step 2: the group's right face snaps onto G1. Step 3: G1 can't be picked or moved in the 3D view nor nudged (unchanged); its position is still editable only in the inspector.

## TC-measure-tool-40: Hold Shift to measure along Z (MLM-50)
- **Preconditions**: Medir on; camera orbited so A is seen from the front-right and above (its thickness and the floor in front of it are visible). Board A's front face is at z = 7.5 and its back face at z = -7.5.
- **Steps**:
  1. Click A's top front right corner (200, 400, 7.5). Without Shift, move the pointer toward the viewer (in front of A, along Z).
  2. Hold Shift and move the pointer toward the viewer, then away from it (behind A).
  3. Still holding Shift, move the pointer near A's top back right corner (200, 400, -7.5).
  4. Still holding Shift, click.
  5. Press `Ctrl/⌘ + Z`.
- **Expected**: Step 1: as before MLM-50: the measured line is along X or Y, never along Z. Step 2: the sky-blue measured line now runs along Z from the start (in front of A, then behind it); it stays on the line through the start, never sideways or up; the label shows the depth distance, and the dashed guide preview is a vertical line from the floor up at the end. Step 3: the end marker snaps to the back corner and the label reads `15mm / 1,5cm`. Step 4: a vertical dashed black guide is created; in "Copiar el JSON de la escena" it is `{ axis: "y", position: { x: 200, y: 0, z: -7.5 } }`; Medir stays on. Step 5: the guide is removed (one undo step).
- **Automation notes**: `findMeasurePointer({ isZAxisLocked: true, ... })` returns axis `"z"` and a point with the start's x and y; `computeMeasurement({ axis: "z", start: {x:200,y:400,z:7.5}, pointer: {x:200,y:400,z:-7.5}, typedDistance: null })` → distance 15, guide `{ axis: "y", position: { x: 200, y: 0, z: -7.5 } }`.

## TC-measure-tool-41: Pressing and releasing Shift switches the axis without moving the mouse
- **Preconditions**: Medir on, same camera as TC-measure-tool-40, a measurement started at A's top front right corner.
- **Steps**:
  1. Place the pointer up and to the right of the start (an X or Y measurement shows). Don't move the mouse from here on.
  2. Press and hold Shift.
  3. Release Shift.
  4. Press Shift before the first click (start a new measurement first with Esc, then hover A and press Shift).
- **Expected**: Step 2: the measured line, label and guide preview switch to Z immediately. Step 3: they switch back to the same X or Y measurement as in step 1. Step 4: nothing changes (the marker stays on the snapped point of A); Shift only matters during a measurement.
- **Automation notes**: dispatch `keydown`/`keyup` Shift on `window` and assert `editorQueries.getMeasureAxis()` goes `"z"` → previous axis.

## TC-measure-tool-42: Z measurement with Alt and with a typed distance
- **Preconditions**: Medir on, same camera as TC-measure-tool-40.
- **Steps**:
  1. Start a measurement at A's top front right corner, hold Shift and Alt and move the pointer over A's top back right corner.
  2. Release Alt (keep Shift), then cancel with Esc.
  3. Start a new measurement at the same corner, hold Shift, move the pointer in front of A (toward the viewer), then, with Shift still held, move the pointer down onto the bottom toolbar and release Shift there.
  4. Type `300` in "Distancia (mm)" and press Enter.
- **Expected**: Step 1: the end doesn't snap to the corner: it follows the Z line under the cursor (the label is not exactly `15mm / 1,5cm`). Step 2: it snaps to the corner (`15mm / 1,5cm`) without moving the mouse; Esc cancels with no guide. Step 3: the measurement stays along Z after Shift is released over the toolbar. Step 4: a vertical guide at `{ x: 200, y: 0, z: 307.5 }` (300 mm toward the viewer from z = 7.5), with `props: { axis: "y", isDepthGuide: true }` in the scene JSON.
- **Automation notes**: `findMeasurePointer` with `isSnappingEnabled: false` ignores snap targets; `setMeasurementTypedDistance(300)` with `measureAxis: "z"` and a pointer at z > 7.5 → guide z 307.5.

## TC-measure-tool-43: Moving and resizing snap to a depth guide's Z (MLM-50 testing round 1)
- **Preconditions**: the default scene (board A, front face at z = 7.5, back face at z = -7.5). Orbit the camera so A is seen from the front-right and above. With Medir on, click A's top front right corner (200, 400, 7.5), hold Shift, point toward the viewer, move down onto the bottom toolbar, release Shift, type `500` and press Enter: a depth guide "Guía 1" at z = 507.5 (`isDepthGuide: true` in "Copiar el JSON de la escena"). Turn Medir off, select A and turn the moving mode on (`M`).
- **Steps**:
  1. Drag A slowly toward the viewer (along Z) until its front face is close to z = 507.5; stop without releasing.
  2. Keep dragging until A's back face gets close to the guide; release.
  3. Drag A sideways (along X) across the guide's X (x = 200).
  4. Turn the moving mode off, select A and drag its front (thickness) resize handle toward the guide.
  5. Import a scene whose guide has `"props":{"axis":"x","isDepthGuide":true}`, and one whose vertical guide has no `isDepthGuide`.
- **Expected**: Step 1: within 25 mm, A jumps so its front face sits on z = 507.5 (A's Z `500`) and the guide turns orange and thicker. Step 2: the back face snaps (A's Z `515`); after the release the guide is black again. Step 3: no X snap to the guide (it doesn't turn orange as A's faces cross x = 200). Step 4: the front face snaps onto z = 507.5 and the guide turns orange. Step 5: the horizontal guide gets `isDepthGuide: false` and snaps on Y as before; the vertical guide without the prop gets `false` and snaps on X, never on Z (TC-measure-tool-37 still passes).
- **Automation notes**: `getGuideLineSnapPlane` returns `{ axis: "z", value: 507.5 }` for a depth guide; `guideLineDefinition.parseProps({ axis: "x", isDepthGuide: true })` → `{ axis: "x", isDepthGuide: false }`, `parseProps({ axis: "y" })` → `isDepthGuide: false`.
