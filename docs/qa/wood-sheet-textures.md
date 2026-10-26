# Wood sheet textures

Manual test cases for the wood grain texture of wood sheets (task `mlm-11`): front/back faces always show the grain tinted by the finish color, with a per-sheet direction ("Vertical"/"Horizontal"); each edge can be textured on its own with "A lo largo"/"A lo ancho". Telescopic rails and shapes stay plain. Code: `src/features/editor-3d/objects/wood-sheet/` (`wood-sheet.textured.tsx`, `wood-sheet.texture.ts`, `wood-sheet.texture-fields.tsx`, `wood-sheet.textured-inspector.tsx`, `wood-sheet.textured-multiple-inspector.tsx`, `wood-sheet.definition.ts`), `objects/scene-file.ts`, `public/textures/wood-grain.jpg`. Spec: `docs/specs/wood-sheet-textures.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, one wood sheet (A, default 60 × 40 × 1.6 cm, "Blanco" or first finish) added from the object library and selected.

## TC-wood-sheet-textures-01: New sheet shows vertical grain on its faces and plain edges
- **Steps**:
  1. Look at A's front face, then orbit to see its back face.
  2. Zoom in on its four edges (thickness faces).
- **Expected**: Both faces show a light wood grain running along the sheet's height (40 cm side), tinted by the finish. The four edges are a plain color, same as before this change. The selection outline (sky blue, thicker) still renders. No console errors.
- **Automation notes**: unit-level: `woodSheetDefinition.createProps()` returns `grainDirection: "vertical"` and four edges `{ isTextured: false, grainDirection: "lengthwise" }`; `getFaceTextureTransform` returns `null` for every edge and `{ rotation: 0, repeat: [1, 400/600] }` for front/back.

## TC-wood-sheet-textures-02: Every finish is tinted, light finishes stay light
- **Steps**:
  1. Pick each finish in the finish picker in turn.
- **Expected**: The grain stays visible on every finish and takes its color; "Blanco" still reads as white with a subtle grain, dark finishes (e.g. "Nogal") still show the grain.
- **Automation notes**: visual only; assert the face materials have `map` set and `color` equal to `props.color`.

## TC-wood-sheet-textures-03: Change the face grain direction
- **Steps**:
  1. In the inspector, check "Dirección de la veta" shows "Vertical".
  2. Choose "Horizontal".
  3. Choose "Vertical" again.
- **Expected**: Step 2: the grain on both faces turns to run along the width (60 cm side) immediately. Step 3: back along the height. The select always shows the current value.
- **Automation notes**: select the option with `userEvent`; assert `editorQueries` object props `grainDirection`; assert `getFaceTextureTransform({ face: "front" })` rotation `Math.PI / 2` and repeat `[height/600, width/600]` for horizontal.

## TC-wood-sheet-textures-04: Grain direction follows the sheet when rotated
- **Steps**:
  1. Set A to "Horizontal".
  2. Rotate A 90° around Z, then around X, then around Y (toolbar/shortcuts).
- **Expected**: After each rotation the grain still runs along the sheet's own 60 cm side (its width), wherever that side ends up in the scene.
- **Automation notes**: visual; the texture is in local geometry space so no code path depends on rotation. Assert props don't change on rotation.

## TC-wood-sheet-textures-05: Grain scale is constant across sizes (no stretching)
- **Steps**:
  1. Look at A (60 × 40 cm) up close.
  2. Add sheet B and set it to 244 × 183 cm in the inspector.
  3. Drag a resize handle on A to make it much wider, then narrower.
- **Expected**: The spacing of the grain lines looks the same on A and B and doesn't stretch while resizing; on B the texture repeats about 4 × 3 times (one tile = 60 cm). Check the repeat isn't distracting (e.g. the small round knot repeating every 60 cm); report if the 600 mm tile looks too coarse or too fine.
- **Automation notes**: assert `repeat = [width/600, height/600]` for faces after `setSize`; visual for the look.

## TC-wood-sheet-textures-06: Texture an edge and choose its direction
- **Steps**:
  1. Under "Cantos", check the four rows "Superior", "Inferior", "Izquierdo", "Derecho", each with a "Con textura" button not pressed and no direction select.
  2. Click "Con textura" on "Superior".
  3. Look at A's top edge; then choose "A lo ancho" in its direction select.
  4. Click "Con textura" on "Derecho" and look at A's right edge; choose "A lo ancho".
  5. Click "Con textura" on "Superior" again.
- **Expected**: Step 2: the button shows the pressed style (`aria-pressed="true"`) and a direction select appears with "A lo largo" selected. Step 3: the top edge shows grain running along the edge (60 cm), then across it (through the 1.6 cm thickness); other edges stay plain. Step 4: the right edge shows grain along its 40 cm length, then across the thickness. Step 5: the top edge goes back to plain color, its select disappears, the right edge stays textured.
- **Automation notes**: `getByRole("button", { name: "Con textura" })` per row; assert `aria-pressed`; assert `props.edges` is a full object with only the toggled edge changed; `getFaceTextureTransform` for `top` lengthwise → rotation `Math.PI / 2`, crosswise → 0; for `right` lengthwise → 0, crosswise → `Math.PI / 2`.

## TC-wood-sheet-textures-07: Edge texture survives resizing and thickness changes
- **Preconditions**: A with "Superior" and "Izquierdo" textured.
- **Steps**:
  1. Change the thickness to 1.8 cm, then resize A by dragging.
- **Expected**: The textured edges keep the grain at the same scale, not stretched; `grainDirection` and `edges` are kept after resizing.
- **Automation notes**: `setSize` spreads props; assert `edges` unchanged after `editorCommands` resize.

## TC-wood-sheet-textures-08: Multiple selection of wood sheets
- **Preconditions**: three wood sheets A, B, C; A and B "Vertical", C "Horizontal".
- **Steps**:
  1. Select A and B.
  2. Add C to the selection.
  3. Choose "Horizontal".
  4. Press Ctrl/⌘ + Z, then redo.
  5. Select A and a telescopic rail.
- **Expected**: Step 1: the multiple inspector shows "Dirección de la veta" = "Vertical", and no "Cantos" section. Step 2: the select shows no value. Step 3: all three turn horizontal. Step 4: undo restores A and B to vertical and C stays horizontal, in one step; redo reapplies. Step 5: no multiple inspector (mixed types), as before.
- **Automation notes**: assert the select's displayed value is empty for mixed values; one history entry for the `updateObjectsProps` call.

## TC-wood-sheet-textures-09: Undo/redo of texture edits
- **Steps**:
  1. Choose "Horizontal", wait 2 s, texture "Inferior", wait 2 s, set it to "A lo ancho".
  2. Press Ctrl/⌘ + Z three times, then redo three times.
  3. Quickly (within 1 s) toggle "Superior" and then "Inferior" on, then undo once.
- **Expected**: Step 2: each undo reverts one edit in reverse order (3D view and inspector update); redo reapplies them. Step 3: one undo reverts both toggles (rapid edits to the same `edges` prop coalesce, same as other prop edits).
- **Automation notes**: use fake timers to step past the 1 s `COALESCE_WINDOW_MS`; assert history length.

## TC-wood-sheet-textures-10: Persistence (draft, export/import, cloud)
- **Steps**:
  1. Set A horizontal with "Izquierdo" textured "A lo ancho"; reload the page.
  2. Export the scene file, open a new project, import it.
  3. Signed in, with a cloud project: make the same edits, save to the cloud, reload.
- **Expected**: In every case A comes back horizontal with the left edge textured across, and the inspector shows those values.
- **Automation notes**: mock local storage and the `next-api` cloud projects client; assert the round-tripped props equal the originals.

## TC-wood-sheet-textures-11: Scenes saved before textures load with defaults
- **Steps**:
  1. Import a scene file (v2) whose wood sheets only have `color`, `height`, `thickness`, `width` props (plus a telescopic rail and a shape).
  2. Same with a local draft saved before this change.
- **Expected**: No errors; sheets show vertical grain and plain edges; the inspector shows "Vertical" and all edges untextured. The rail and the shape are unchanged.
- **Automation notes**: `parseSceneDocument` on a fixture without the new props; assert defaults are filled.

## TC-wood-sheet-textures-12: Rails and shapes are unchanged
- **Steps**:
  1. Add a telescopic rail and a shape; select each.
  2. Export the scene and open the JSON.
- **Expected**: Both render with a plain color (no grain). Their inspectors have no "Dirección de la veta" or "Cantos". In the JSON their props have only `color`, `height`, `thickness`, `width`.
- **Automation notes**: assert `createProps()` keys for both definitions; `queryByText("Dirección de la veta")` is null in their inspectors.

## TC-wood-sheet-textures-13: Sheets visible while the texture loads
- **Preconditions**: DevTools network throttled ("Slow 3G"), cache disabled.
- **Steps**:
  1. Reload a project with several wood sheets.
- **Expected**: The sheets appear right away with a plain color and switch to the grain when `/textures/wood-grain.jpg` arrives; none disappear or flicker out. Selection works during loading.
- **Automation notes**: mock `useTexture` to suspend and assert the plain `WoodSheet` fallback renders.

## TC-wood-sheet-textures-14: Resize drag doesn't re-upload the grain texture (mlm-12)
- **Preconditions**: a scene with at least 10 wood sheets, half of them with two or more textured edges; one textured sheet (A) selected. Chrome DevTools open, Performance panel, "Screenshots" off.
- **Steps**:
  1. Start a Performance recording.
  2. Drag one of A's resize handles back and forth for about 3 seconds, then release.
  3. Stop the recording. In the Main track, search (Ctrl/⌘ + F) for `texImage2D` and `texSubImage2D`, and look at the Frames track.
  4. Repeat steps 1-3 changing A's width in the inspector a few times, and switching "Dirección de la veta" between "Vertical" and "Horizontal".
- **Expected**: No `texImage2D`/`texSubImage2D` calls during the drag, the inspector edits or the direction switches (at most one when a face is first textured). Frames stay close to 60 fps during the drag, with no long tasks caused by texture uploads. Before mlm-12, every frame of the drag had uploads of the 1024² image.
- **Automation notes**: not suitable for jsdom. As a WebGL integration/e2e test: spy on `WebGL2RenderingContext.prototype.texImage2D`, perform a `setSize` on A via `editorCommands` N times rendering a frame each time, and assert the spy call count doesn't increase after the initial load. Unit-level alternative: render `SheetFaceMaterial` with R3F test renderer, change `transform`, and assert the `map` instance is the same object and its `version` didn't change.

## TC-wood-sheet-textures-15: Grain still re-tiles and rotates after the in-place update (mlm-12)
- **Preconditions**: A (60 × 40 × 1.6 cm) with "Superior" and "Derecho" textured.
- **Steps**:
  1. Drag a resize handle to make A about 180 cm wide, then 30 cm wide.
  2. Set width 244 cm, height 183 cm, thickness 1.8 cm in the inspector.
  3. Switch "Dirección de la veta" to "Horizontal", then "Vertical".
  4. Switch "Superior" between "A lo largo" and "A lo ancho"; same for "Derecho".
  5. Undo all steps one by one, then redo.
- **Expected**: Steps 1-2: the grain keeps its real-world scale on the faces and the textured edges during and after the change (one tile = 60 cm; on 244 × 183 cm it repeats about 4 × 3 times); nothing stretches, and the grain updates on the same frame as the geometry (no frame with stretched grain). Steps 3-4: the grain rotates 90° on the affected faces only. Step 5: each undo/redo restores the matching grain scale and direction.
- **Automation notes**: assert the face material's `map.repeat` equals `[faceWidth/600, faceHeight/600]` (from `getFaceTextureTransform`) and `map.rotation` is `0` or `Math.PI / 2` after each `editorCommands` change, and that `map` is the same instance across changes.

## TC-wood-sheet-textures-16: Texture clones are disposed (no GPU texture leak) (mlm-12)
- **Preconditions**: a way to read `renderer.info.memory.textures`: the "Three.js Developer Tools" browser extension (renderer info panel), or a temporary, uncommitted `useThree(({ gl }) => gl)` + `console.log(gl.info.memory)` (e.g. on a button or every few seconds) in a local build.
- **Steps**:
  1. Note the texture count with one textured sheet A in the scene.
  2. Add 5 wood sheets, texture all four edges on each, then delete them (select and Delete). Repeat 5 times.
  3. On A, toggle "Con textura" on all four edges on and off 10 times.
  4. Undo and redo the add/delete cycles a few times.
  5. Note the texture count again.
- **Expected**: The count in step 5 is the same as in step 1 (texture clones with the same settings share one GPU texture, so it may stay at a small constant). The count never keeps growing with each cycle. No console errors or WebGL warnings.
- **Automation notes**: spy on `Texture.prototype.dispose` and assert every clone created by `SheetFaceMaterial` is disposed once the face unmounts (sheet deleted or edge un-textured); assert `gl.info.memory.textures` after the cycles equals the initial value.

## TC-wood-sheet-textures-17: Grain direction and edges follow a rotated sheet as placed (MLM-53)
- **Preconditions**: 2048x1144 viewport, `/project/<uuid>` open; wood sheet A, Ancho 600, Alto 400, "Dirección de la veta" "Vertical", "Con textura" on "Izquierdo" only, selected.
- **Steps**:
  1. Rotate A +90° in X, then +90° in Z (lying flat, 400 along X, 600 along Z).
  2. Look at "Dirección de la veta" and the "Cantos" section, and at the grain on the top face in the 3D view.
  3. Open "Lista de cortes" and compare the edge columns, then close it.
  4. Set "Dirección de la veta" to "Vertical".
  5. In "Cantos", turn on "Con textura" for "Derecho".
  6. Open "Lista de cortes" again, then close it.
  7. Rotate A back to X 0°, Z 0° (−90° in Z, then −90° in X).
- **Expected**: 2: the direction reads "Horizontal", and the grain runs along X (along Ancho); "Superior" is the textured edge, the other three aren't. 3: A1 "Sí", B1/B2/A2 "No", matching "Superior". 4: the grain turns to run along Z (along Alto). 5: one of the two 600 mm edges running along Z (along Alto) turns textured in 3D. 6: B2 "Sí" and A1 "Sí", the others "No". 7: unrotated, the inspector reads "Horizontal", "Izquierdo" and "Inferior" textured (the same stored props shown with the sheet's own names).
- **Automation notes**: unit-test `orientSheetEdges` and `orientGrainDirection`: applying each twice returns the input; with `isSwapped` false they return the input unchanged.
