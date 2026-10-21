# Medir tool and guide lines

Manual test cases for the "Medir" tool (MLM-35, reworked by MLM-38 and MLM-39): with it on, a click on an object picks a start point (snapped to corners, edge midpoints and edges of visible objects within 15 px, else the face point; Alt disables snapping; over empty space there is no point and a click starts nothing). The distance along the dominant axis between X (width) and Y (height) shows next to the cursor as `<mm>mm / <cm>cm` (Z is never measured). The second point can be on an object or in empty space (on the vertical X-Y plane through the start, never below the floor). A second click (or Enter after typing a distance in the bottom toolbar) creates a guide line at the start's Z (during a measurement the second point always takes the start's Z, whatever it snaps to or hits; MLM-39): an X measurement creates a vertical dashed black line from the floor up at the measured X (`axis: "y"`, `position.y` 0); a Y measurement creates a horizontal dashed black line, infinite along X, at the measured height (`axis: "x"`). Guides are `guide-line` objects: listed in the objects list as "Guía N", renamable, hideable and deletable, but locked otherwise. Code: `src/features/editor-3d/interactions/measure/`, `interactions/point-snapping/`, `api/measure-commands.ts`, `core/measurement.ts`, `objects/guide-line/`, `src/features/editor-toolbar/editor-bottom-toolbar.tsx`. Spec: "Medir tool" and "Guide lines" in `docs/specs/editor-interactions.md`, "Bottom toolbar" in `docs/specs/editor-layout.md`.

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
## TC-measure-tool-03: Corner to corner along Y creates a horizontal guide; the axis is X or Y, never Z
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner (-200, 0, 7.5) and move the pointer to A's top front left corner (-200, 400, 7.5).
  2. Click.
  3. Start again on A's bottom front right corner; move the pointer mostly to the right, then mostly up, then over A's back face / toward the camera (a change in depth only).
  4. Press Esc.
- **Expected**: Step 1: the measured line is vertical, the label reads `400mm / 40cm`, the guide preview is a horizontal dashed line along X at the top of A. Step 2: a dashed black line along X (spanning the whole scene) is created at height 400, at the start's Z (7.5), also if the second marker snapped to the edge midpoint (z = 0) or a back corner (z = -7.5). Step 3: mostly right → the measured line is along X and the preview vertical; mostly up → the line turns vertical and the preview horizontal at the pointer's height; a depth-only move never changes the distance and the measured line is never along Z or diagonal. Step 4: cancelled, no guide.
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
- **Automation notes**: `findPointerTarget({ isSnappingEnabled: false, emptySpaceFallback: { type: "none" } })` returns kind `face` or `null`; dispatch `keydown`/`keyup` Alt on `window` and assert `measurePointer` changes.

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
- **Expected**: Step 1: the row shows the ruler-dimension-line icon (the same as the Medir button; a measuring tape row keeps the plain ruler icon); the guide turns sky blue and thicker; the properties column shows only the header (ruler-dimension-line icon + name) and "Acciones" with "Ocultar" and "Eliminar" (full width), no Propiedades/Posición/Rotación; no selection box, dimensions or resize handles in the 3D view. Step 2: nothing changes and no undo step is added. Step 3: the row reads "Eje frontal". Step 4: the line disappears and comes back. Step 5: the guide is removed (one undo step) and undo restores it. Step 6: the guide moves into the category.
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
  1. Create a guide far to the right of A (e.g. at x = 2000). Click the "Tablero" add button.
  2. With Medir off, click exactly on a guide over empty floor; then click where a guide crosses A.
  3. Turn box selection on and drag a rectangle over a guide only.
  4. Drag A (moving mode) along a guide; start a Medir measurement on A and move the pointer over a guide in empty space.
  5. Open the add buttons and the right-click "Insertar aquí" list.
- **Expected**: Step 1: the new board spawns next to A as if the guide didn't exist. Step 2: clicking the guide selects nothing (clears the selection); clicking where it crosses A selects A. Step 3: nothing is selected. Step 4: no snap guide/snapping to the guide line; the Medir marker stays on the measuring plane under the cursor, not on the guide. Step 5: no "Guía" entry in either.
- **Automation notes**: `getObjectBoxes` excludes guides; `getCreatableObjectDefinitions()` has no `guide-line`; the line has a no-op `raycast`.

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
- **Expected**: Step 1: an empty 40 px bar with a top border sits under the 3D view and above nothing else; the 3D view fills the rest with no scrollbars. Step 2: the keyboard list has `L` → "Activar / desactivar la herramienta Medir"; the mouse list has "Clic en dos puntos (Medir)" → "Medir la distancia y crear una guía (Alt: sin imán; Esc o clic derecho: cancelar)"; the Esc row reads "Cancelar el movimiento de esquina o la medición / salir de Medir o de la selección por área / quitar la selección".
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
- **Automation notes**: `findPointerTarget` with `{ type: "plane", plane: z = start.z }` returns kind `"plane"`; the controller replaces its Z with `start.z` exactly. Verified in Chrome (MLM-38): label `900mm / 90cm`, guide `{ axis: "x", y: 901, z: 7.5 }`.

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
- **Expected**: Step 2: the second marker follows the height (and X) of what it snaps to or hits, but always stays at z = 150 (on the plane of A's front face): side face → (200, ~150, 150), back edge → (200, ~250, 150), top face → (~100, 400, 150), back edge midpoint → (0, 400, 150), back corner → (200, 400, 150); the dashed preview guide is a horizontal line at the snapped height along A's top front edge, never behind it. The label shows the height (`400mm / 40cm` on the top). Step 3: a horizontal guide `{ axis: "x", y: 400, z: 150 }`. Step 4: the guide runs along A's front face, not its back face.
- **Automation notes**: regression test for MLM-39. Unit test `getMeasurePoint({ startZ: 150, target: { kind: "corner", point: { x: 200, y: 400, z: -150 } } })` → `{ x: 200, y: 400, z: 150 }` (same for `edge-midpoint`, `edge`, `face`, `plane`), and `computeMeasurement({ start: {x:200,y:0,z:150}, pointer: {x:200,y:400,z:-150} }).guide.position.z === 150`. Verified in headless Chrome (MLM-39 QA round 1): markers at z = 150 for every target, guide `{ axis: "x", x: 200, y: 400, z: 150 }`, preview line at z = 150.

## TC-measure-tool-22: The second point keeps the start's Z over another object (X, Alt, typed distance)
- **Preconditions**: Medir on, the scene of TC-measure-tool-21.
- **Steps**:
  1. Click A's bottom front right corner (200, 0, 150), move the pointer near B's bottom front left corner (500, 0, -492.5), then over B's front face (~750, 60) and click.
  2. Click the same start, hold Alt, move over B's front face near (820, 40) and click; release Alt.
  3. Click the same start, move over B's front face, type `250` and press Enter.
  4. Click A's top front right corner (200, 400, 150), move down near A's back right vertical edge at ~y = 100 (z = -150), type `500` and press Enter.
  5. Before any click (no measurement), hover B's corner and B's face; then hover the sky.
- **Expected**: Step 1: the marker sits at (500, 0, 150) on B's corner (label `300mm / 30cm`), then at (~750, 60, 150); the click creates a vertical guide `{ axis: "y", x: ~750, y: 0, z: 150 }` (in front of A's front face plane, not at B's depth). Step 2: the marker is the unsnapped face point at z = 150; a vertical guide at x ≈ 820, z = 150. Step 3: label `250mm / 25cm`; a vertical guide `{ x: 450, z: 150 }`. Step 4: label `300mm / 30cm` before typing, `400mm / 40cm` after (clamped at the floor); a horizontal guide `{ axis: "x", y: 0, z: 150 }`. Step 5: the marker sits on B at B's own Z (z = -492.5, e.g. (500, 200, -492.5) on its top left corner); over the sky there is no marker.
- **Automation notes**: drive `findPointerTarget` mocks returning targets at z = -492.5 with `startZ = 150` and assert `measurePointer.z === 150`; with `startZ = null` assert the target's own Z. Verified in headless Chrome (MLM-39 QA round 1): all guides at z = 150, before the first click markers at B's Z, no marker over the sky.
