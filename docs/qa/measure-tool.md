# Medir tool and guide lines

Manual test cases for the "Medir" tool (MLM-35): with it on, a click picks a start point (snapped to corners, edge midpoints and edges of visible objects within 15 px, else the face or floor point; Alt disables snapping), the distance along the dominant floor axis (X or Z) shows next to the cursor as `<mm>mm / <cm>cm`, and a second click (or Enter after typing a distance in the bottom toolbar) creates a guide line: a dashed black infinite line on the floor, perpendicular to the measured axis, through the measured end. Guides are `guide-line` objects: listed in the objects list as "Guía N", renamable, hideable and deletable, but locked otherwise. Code: `src/features/editor-3d/interactions/measure/`, `interactions/point-snapping/`, `api/measure-commands.ts`, `core/measurement.ts`, `objects/guide-line/`, `src/features/editor-toolbar/editor-bottom-toolbar.tsx`. Spec: "Medir tool" and "Guide lines" in `docs/specs/editor-interactions.md`, "Bottom toolbar" in `docs/specs/editor-layout.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, viewport 2048x1144, default camera, and a scene imported from this JSON (board A: 400 x 400 x 15 mm, centered at x = 0, so its bottom front corners are (-200, 0, 7.5) and (200, 0, 7.5)):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero 1","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

Read guide positions with "Copiar el JSON de la escena" (or an export): `position.x` for an `axis: "z"` guide, `position.z` for an `axis: "x"` one.

## TC-measure-tool-01: Toggle, shortcut and mutual exclusion
- **Steps**:
  1. Hover the Medir button (ruler-dimension-line icon: a ruler with a dimension line above it, after the moving mode button) in the top toolbar.
  2. Press `L` with the pointer over the 3D view.
  3. Press `B`, then `L`, then `M`, then `L`.
  4. Click the Medir button.
- **Expected**: Step 1: tooltip "Medir (L): haz clic en dos puntos para medir la distancia y crear una guía". Step 2: the button is pressed (`aria-pressed="true"`) and the cursor over the 3D view is a crosshair. Step 3: `B` turns Medir off and box selection on; `L` turns box selection off and Medir on; same with `M` and the moving mode. Only one of the three is pressed at any time. Step 4: Medir turns off, the cursor goes back to normal.
- **Automation notes**: assert `editorQueries.isMeasureToolActive()`, `isBoxSelectionActive`, `isMovingModeActive` after `keydown` on `window`; assert `aria-pressed` on the three toolbar buttons. Verified in Chrome.

## TC-measure-tool-02: Corner to corner measurement creates a guide
- **Preconditions**: Medir on, board A selected before turning it on.
- **Steps**:
  1. Move the pointer near A's bottom front left corner.
  2. Click, then move the pointer near A's bottom front right corner.
  3. Click.
  4. Press `Ctrl/⌘ + Z`, then `Ctrl/⌘ + Shift + Z`.
- **Expected**: Step 1: a small sky-blue marker with a white border sits exactly on the corner. Step 2: a "Distancia (mm)" input appears, focused, at the right end of the bottom toolbar; a sky-blue line goes from the start to the measured end, a sky-blue dashed line (the guide preview) runs along Z through the end, and a dark label below-right of the cursor reads `400mm / 40cm`. Step 3: a dashed black line along Z appears through x = 200, the objects list gets "Guía 1", A is still selected, the preview, label and input disappear and Medir stays on. Step 4: undo removes "Guía 1" (one step), redo restores it.
- **Automation notes**: drive `startMeasurement()` / `completeMeasurement()` with a mocked `measurePointer`; assert the new object `{ type: "guide-line", props: { axis: "z" }, position.x: 200, position.y: 0 }`, `selectedObjectIds` unchanged, `history.past.length` +1. Unit test `computeMeasurement` and `formatMeasurementDistance(400) === "400mm / 40cm"`. Verified in Chrome: guide at x = 200.

## TC-measure-tool-03: Dominant axis switches and guide is perpendicular
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner.
  2. Move the pointer mostly to the right (along X), then mostly toward the camera (along Z).
  3. Click while the pointer is mostly along Z.
- **Expected**: Step 2: along X the measured line is parallel to the red axis and the guide preview runs along Z; along Z the measured line is parallel to the green axis and the preview turns 90° to run along X. The label always shows only the distance on the dominant axis. Step 3: the new guide has `axis: "x"`, `position.z` = 7.5 + the shown distance, `position.x` = -200.
- **Automation notes**: `computeMeasurement` with `|dz| > |dx|` returns axis `z`; a tie returns `x`. `completeMeasurement` creates the guide with the other axis.

## TC-measure-tool-04: Typed distance with Enter
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner and move the pointer to the right of A.
  2. Type `250` (the input is already focused).
  3. Press Enter.
- **Expected**: Step 2: the label reads `250mm / 25cm` and the measured line is 250 mm long toward the pointer whatever the pointer distance. Step 3: a guide along Z is created at x = 50 (-200 + 250); the input disappears; Medir stays on.
- **Automation notes**: `setMeasurementTypedDistance(250)` then `completeMeasurement()`; assert `position.x === 50`. Verified in Chrome.

## TC-measure-tool-05: Typed distance with a canvas click, decimals and invalid text
- **Preconditions**: Medir on.
- **Steps**:
  1. Click A's bottom front left corner, move the pointer far to the left of A, type `100` and click on the canvas.
  2. Start another measurement from the same corner toward A's bottom front right corner and type `abc`, then `-5`, then `12,5`, then `12.5`, then clear the input.
  3. Press Esc in the input.
- **Expected**: Step 1: the guide is created at x = -300 (100 mm toward the pointer, Decision 13), not where the pointer is. Step 2: `abc` and `-5` show the pointer distance (`400mm / 40cm`); `12,5` and `12.5` show `12,5mm / 1,25cm`; empty goes back to the pointer distance. Step 3: no guide, input gone, Medir on.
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
  3. Click on empty floor, then press Esc in the input.
  4. Double click on A.
  5. Left drag, then right drag on the canvas.
- **Expected**: Step 1: no resize handles (selection box still shown). Steps 2-3: each click starts a measurement (input appears); A stays selected and doesn't move. Step 4: no rename starts in the objects list. Step 5: left drag orbits, right drag pans; neither starts or completes a measurement.
- **Automation notes**: `handlePointerMissed` and `useMoveInteraction.handleClick` are no-ops with the tool on; assert `selectedObjectIds` unchanged and `renamingObjectId === null`.

## TC-measure-tool-08: Alt disables snapping
- **Preconditions**: Medir on.
- **Steps**:
  1. Move the pointer within ~10 px of A's bottom front left corner; hold Alt; release Alt.
  2. Click with Alt held, move right and look at the label.
- **Expected**: Step 1: the marker jumps to the corner without Alt, leaves it (face or floor point under the pointer) with Alt, and jumps back on release without moving the mouse. Step 2: the start is the unsnapped point (the distance to A's other corner is not exactly 400).
- **Automation notes**: `findPointerTarget({ isSnappingEnabled: false })` returns kind `face`/`floor`; dispatch `keydown`/`keyup` Alt on `window` and assert `measurePointer` changes.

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
  4. Drag A (moving mode) along a guide; start a Medir measurement near a guide over empty floor.
  5. Open the add buttons and the right-click "Insertar aquí" list.
- **Expected**: Step 1: the new board spawns next to A as if the guide didn't exist. Step 2: clicking the guide selects nothing (clears the selection); clicking where it crosses A selects A. Step 3: nothing is selected. Step 4: no snap guide/snapping to the guide line; the Medir marker sits on the floor, not on the guide. Step 5: no "Guía" entry in either.
- **Automation notes**: `getObjectBoxes` excludes guides; `getCreatableObjectDefinitions()` has no `guide-line`; the line has a no-op `raycast`.

## TC-measure-tool-13: Scene file: export, import, local draft and validation
- **Steps**:
  1. Create two guides (one per axis), export the scene, start a new scene and import the exported file.
  2. Reload the page.
  3. Import a file with three `guide-line` objects: `props: { "axis": "x" }` with `"groupId": "g1"` (and a group `g1`), `"position": { "x": 10, "y": 500, "z": 300 }` and `"rotation": { "x": 90, "y": 180, "z": 270 }`; `props: { "axis": "y" }`; and `props: {}` with `"position": { "x": -700, "y": -50, "z": 0 }` and `"rotation": { "x": 0, "y": 90, "z": 0 }`.
  4. Reload the page and copy the scene JSON.
- **Expected**: Step 1: both guides come back with the same id, name, position and axis. Step 2: the local draft keeps them. Step 3: the `"x"` one renders along X on the floor and is not in any group; the `"y"` one is dropped; the one without axis gets `"z"` and renders on the floor. Step 4: both guides have `position.y: 0` (x/z kept: (10, 0, 300) and (-700, 0, 0)), `rotation: { x: 0, y: 0, z: 0 }` and `groupId: null`.
- **Automation notes**: `parseSceneDocument` unit tests: invalid axis dropped (`isValidProps`), missing axis filled by `createProps()`, `groupId` cleared and `rotation`/`position.y` reset to 0 for guides; round trip `serializeSceneFile` → `parseSceneDocument` is identity. Mock local storage for the draft. Verified in Chrome (import validation incl. the rotation/elevation reset, draft after reload).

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
