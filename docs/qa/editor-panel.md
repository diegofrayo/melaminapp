# Editor panel

Manual test cases for the editor page's right side panel (task `mlm-19`, two-column layout): the objects column ("Objetos", always shown, at the right edge) and the properties column ("Propiedades", the selection inspector, placed between the 3D view and the objects column). Since `mlm-29` the properties column is always shown, with an empty state titled "Ningún objeto seleccionado" when nothing is selected, so the panel is a fixed 640 px. The keyboard and mouse reference is no longer in the panel (see `docs/qa/editor-toolbar.md`, TC-editor-toolbar-11). Code: `src/features/editor-panel/`, `src/features/pages/editor/editor.page.tsx`. Spec: `docs/specs/editor-layout.md` ("Side panel", "Canvas sizing").

Unless a case says otherwise, the preconditions are: desktop window of at least 1440 × 900, `/project/<uuid>` open.

A "long scene" below means a scene with at least 30 list rows (e.g. add 30 wood sheets with the toolbar, or import a scene JSON with 30+ objects, some of them grouped).

## TC-editor-panel-01: Empty properties column and objects column with nothing selected (long scene)
- **Preconditions**: long scene, nothing selected (click empty space in the 3D view or press Escape).
- **Steps**:
  1. Look at the side panel.
  2. Scroll with the mouse wheel over the objects list.
  3. Scroll with the mouse wheel over the "Objetos" title.
- **Expected**: Step 1: the panel is 640 px wide: the "Propiedades" column with only the "NINGÚN OBJETO SELECCIONADO" title (see TC-editor-panel-10) and the objects column; both span from just below the toolbar to the bottom of the window; no "Teclado y ratón" anywhere in the panel. Step 2: only the list scrolls; the "Objetos" title stays in place. Step 3: nothing moves (neither the panel nor the page has a vertical scrollbar).
- **Automation notes**: needs real CSS layout (Playwright, not jsdom). Assert `getByRole("complementary")` width is 640, the regions inside it are "Propiedades" then "Objetos", `ul.scrollHeight > ul.clientHeight`, the region's bottom equals `window.innerHeight` (±1 px) and `queryByText("Teclado y ratón")` inside the panel is null.

## TC-editor-panel-02: Objects column with few objects or an empty scene
- **Preconditions**: nothing selected.
- **Steps**:
  1. Start a new scene (empty).
  2. Add two objects with the toolbar, then click empty space in the 3D view.
- **Expected**: Step 1: "Objetos" and the empty-scene message at the top of the column; the column still spans the full height (blank space below inside the section). Step 2: the two rows at the top of the column, the same blank space below them; the panel is still 640 px with the empty "Propiedades" column on the left.
- **Automation notes**: Playwright. With an empty scene, assert the empty-scene text is visible inside the "Objetos" region and the region's height equals the viewport height minus the toolbar height (±1 px).

## TC-editor-panel-03: Properties column for each selection kind
- **Preconditions**: long scene with at least one group, nothing selected.
- **Steps**:
  1. Click one object row in the list.
  2. Ctrl/⌘ + click a second object row.
  3. Click a group row.
  4. Click empty space in the 3D view.
- **Expected**: Steps 1–3: the "Propiedades" column (320 px, left of the objects column) replaces the empty state with the same inspector as before for a single object (step 1), several objects (step 2) and a group (step 3). The panel stays 640 px and the 3D view keeps its width; the objects column keeps its left edge, width and list scroll position in every step. Step 4: the column shows the "NINGÚN OBJETO SELECCIONADO" empty state again; no width changes.
- **Automation notes**: drive selection with `editorCommands.selectObject(id)` / `selectGroup` / `clearSelection` or by clicking rows. Playwright: assert the objects region's `getBoundingClientRect().left` and `ul.scrollTop` are unchanged between steps, and the "Propiedades" region's width is 320. jsdom is enough for content: `getByRole("region", { name: "Propiedades" })` exists in every step and is the previous sibling of the "Objetos" region; it contains the inspector header in steps 1–3 and only the heading "Ningún objeto seleccionado" after step 4.

## TC-editor-panel-04: Properties column scrolls on its own
- **Preconditions**: a scene with a group of several objects; window about 700 px tall.
- **Steps**:
  1. Select the group (click its row).
  2. Scroll with the mouse wheel over the properties column down to its last section.
  3. Scroll with the mouse wheel over the objects list.
- **Expected**: Step 2: only the properties column scrolls; the objects column and the page don't move. Step 3: only the list scrolls; the properties column keeps its scroll position.
- **Automation notes**: Playwright with `page.setViewportSize({ height: 700 })`. Assert `propertiesRegion.scrollHeight > propertiesRegion.clientHeight`, scroll it with `mouse.wheel` and check the objects region's rect and `ul.scrollTop` are unchanged, and `document.scrollingElement.scrollTop === 0`.

## TC-editor-panel-05: Selecting in the 3D view follows the list without resizing the 3D view
- **Preconditions**: long scene, nothing selected, list scrolled to the top, moving mode off.
- **Steps**:
  1. In the 3D view, click an object whose row is near the end of the list.
  2. Press Escape.
  3. Click the same object again in the 3D view.
- **Expected**: Step 1: the properties column shows the object inspector, the 3D view keeps its width and the list scrolls so the selected row is visible. Step 2: the selection clears, the properties column shows the empty state and the 3D view keeps its width. Step 3: same as step 1. In every step a cube still looks like a cube (no stretching), and after each change clicking an object in the 3D view selects the object under the pointer.
- **Automation notes**: Playwright only (WebGL). Assert the selected row (`[data-list-item-id="<id>"]`) is within the list's visible rect, the canvas width never changes, and `canvas.width / canvas.height` equals the canvas element's CSS aspect (times DPR) after each change.

## TC-editor-panel-06: Press and drag an unselected object in moving mode (regression for mlm-19 round 1)
- **Preconditions**: two wood sheets apart, nothing selected, moving mode on.
- **Steps**:
  1. Press the left button on one wood sheet and, without releasing, move the pointer a few pixels, then hold still.
  2. Release, then drag it a bit more.
  3. Undo (Ctrl/⌘ + Z).
- **Expected**: Step 1: the object is selected and the properties column shows its inspector (the 3D view doesn't resize since `mlm-29`); the object's position (see the inspector's Posición inputs) doesn't change by more than one 10 mm snap step; it doesn't jump tens of centimeters. Step 2: the object follows the pointer. Step 3: one undo per drag restores the previous position.
- **Automation notes**: Playwright only (WebGL). Read the inspector's X / Elevación / Z inputs right after pointerdown + a 400 ms wait and after a 4 px `mouse.move`; assert the delta is below ~20 mm. Then `mouse.move` 50 px more and assert the position changed (the drag still works). Verified in round 2 with headless Chromium at 1440x900: 0 mm after 4 px, then -100 / -80 mm (X / Z) after 54 px.

## TC-editor-panel-07: Box selection, resize handles and dragging with the side panel
- **Preconditions**: two wood sheets apart, one of them selected (panel at 640 px).
- **Steps**:
  1. Turn moving mode on and drag the selected sheet.
  2. Turn moving mode off and drag a resize handle of the selected sheet.
  3. Turn box selection on and drag a rectangle around only the other sheet; then click empty space and draw a rectangle around both.
- **Expected**: Step 1: the sheet stays under the pointer. Step 2: the handle resizes the face under the pointer. Step 3: the rectangle selects exactly the sheets inside it, both with and without a selection (the panel is 640 px in both cases).
- **Automation notes**: Playwright only (WebGL). Same assertions as TC-editor-toolbar-08 with the panel at 640 px.

## TC-editor-panel-08: "Show all" button and empty-scene message stay in the objects column
- **Preconditions**: a scene with a few objects, nothing selected.
- **Steps**:
  1. Hide one object with its eye toggle.
  2. Click "Mostrar todo".
  3. Start a new scene.
- **Expected**: Step 1: the "Mostrar todo (1 …)" button appears inside the objects column, below the list. Step 2: the object is visible again and the button disappears. Step 3: the empty-scene message shows inside the objects column.
- **Automation notes**: jsdom is enough: assert the button and the empty-scene paragraph are descendants of the "Objetos" region; spy `editorCommands.showAllObjects`.

## TC-editor-panel-09: Shift and fast moves on a press that selects (regression for mlm-19 round 1)
- **Preconditions**: one wood sheet on the floor, nothing selected, moving mode on.
- **Steps**:
  1. Press the left button on the sheet and immediately move the pointer ~40 px to the right in one quick motion, then release.
  2. Undo (Ctrl/⌘ + Z), click empty space to deselect.
  3. Press on the sheet, wait until the properties column shows the inspector, move ~30 px, hold Shift and move the pointer ~40 px up, release Shift and move ~30 px to the right, release the button.
  4. Undo once.
- **Expected**: Step 1: the sheet moves a few centimeters to the right following the pointer, never a jump of tens of centimeters. Step 3: holding Shift doesn't make the sheet jump, it only goes up (Elevación grows, X/Z unchanged); releasing Shift doesn't jump either (at most one 10 mm snap step) and the sheet moves on the floor plane again at the new height. Step 4: the whole drag is undone in one step (Elevación 0, original X/Z).
- **Automation notes**: Playwright only (WebGL). Same position reads as TC-editor-panel-06 (inspector inputs). Use `keyboard.down("Shift")`/`up("Shift")` between `mouse.move` calls; assert each mode switch changes the position by less than ~20 mm and the vertical phase only changes Elevación.

## TC-editor-panel-10: Empty state of the properties column (mlm-29, mlm-30)
- **Preconditions**: new empty scene (or any scene), nothing selected, window 1600 × 900 (repeat at 1024 × 768).
- **Steps**:
  1. Look at the properties column (between the 3D view and the objects column).
  2. Compare its title with the "Objetos" title of the objects column.
  3. Select an object, then press Escape.
- **Expected**: Step 1: the column is 320 px wide, white, and its only content is the title "NINGÚN OBJETO SELECCIONADO" at the top, followed by blank white space down to the bottom of the window; no divider line under the title (regression for mlm-30), no inputs, icons or hint text. Step 2: same font size (12 px), weight, grey color, uppercase and letter spacing as "OBJETOS", same 16 px left padding, and the same vertical position (both titles 20 px below the top of the panel, e.g. y=69 with the 49 px toolbar); both header rows are 24 px tall. Step 3: the empty state comes back exactly as in steps 1–2.
- **Automation notes**: jsdom: `within(getByRole("region", { name: "Propiedades" })).getByRole("heading", { level: 2, name: "Ningún objeto seleccionado" })` is the only heading and the region has no `input`/`button`. Playwright: compare `getComputedStyle` of both `h2` (fontSize, fontWeight, color, textTransform, letterSpacing), assert both `h2.getBoundingClientRect().top` are equal, both header rows (`section > :first-child`) have height 24, and the empty-state `section` has `borderBottomWidth === "0px"` (verified in mlm-30 QA: both titles at y=69 at 1024 × 768 and 1440 × 900).

## TC-editor-panel-11: Fixed 640 px panel across every selection change (mlm-29)
- **Preconditions**: long scene with at least one group, nothing selected, list scrolled to the middle.
- **Steps**:
  1. Note the 3D view's width and the objects column's left edge.
  2. Click an object in the 3D view.
  3. Ctrl/⌘ + click a second object row.
  4. Group them with Ctrl/⌘ + G.
  5. Press Escape.
  6. Click an object row, then click empty space in the 3D view.
  7. Undo (Ctrl/⌘ + Z) and redo (Ctrl/⌘ + Shift + Z) the grouping.
- **Expected**: In every step the panel is 640 px, the 3D view has the same width as in step 1 (no flicker or canvas resize), and the objects column keeps its left edge. Steps 2–4 show the single-object, multiple-selection ("Selección múltiple") and group inspectors; steps 5 and 6 show the "NINGÚN OBJETO SELECCIONADO" empty state. Step 7: the column shows whatever the restored selection is (inspector or empty state) without changing width.
- **Automation notes**: Playwright (canvas width needs real layout; verified in mlm-29 QA with Chrome at 1600 × 900: aside 640, canvas 960, regions at x=960 and x=1280 in every state). Record `canvas.getBoundingClientRect().width` and the "Objetos" region's `left` once and assert they are equal after each step; drive selection with row clicks, `keyboard.press("Escape")` and `mouse.click` on empty canvas.

## TC-editor-panel-12: Smallest supported viewport, 1024 × 768 (mlm-29, mlm-30)
- **Preconditions**: window 1024 × 768 (the smallest supported size; narrower windows are out of scope), a scene with two wood sheets.
- **Steps**:
  1. With nothing selected, look at the panel.
  2. Click a wood sheet row, scroll the properties column down to the "Acciones" section.
  3. Select both sheets (Ctrl/⌘ + A), then group them (Ctrl/⌘ + G).
- **Expected**: The panel stays 640 px with both columns and the 3D view takes the remaining 384 px; the page doesn't scroll horizontally. Step 1: "NINGÚN OBJETO SELECCIONADO" and "OBJETOS" line up. Step 2: the single-object inspector is taller than the window and the properties column scrolls on its own (the objects column and the 3D view don't move); nothing in the panel is clipped or overlapping, the "Nueva categoría" button stays fully visible. Step 3: same for the multiple-selection and group inspectors.
- **Automation notes**: Playwright `setViewportSize({ width: 1024, height: 768 })`; assert the aside width is 640, `document.documentElement.scrollWidth === innerWidth`, and for the "Propiedades" region `scrollHeight > clientHeight` with `overflowY === "auto"` when an object is selected (mlm-30 QA: 1104/719 single, 888/719 multiple/group) while the "Objetos" region's `scrollHeight === clientHeight`.

## TC-editor-panel-13: First inspector title against "Objetos" with a selection (mlm-30)
- **Preconditions**: two wood sheets, window 1440 × 900.
- **Steps**:
  1. Click one sheet row.
  2. Ctrl/⌘ + A to select both.
  3. Ctrl/⌘ + G to group them.
- **Expected**: In every step the properties column shows the inspector header (icon + name, grey background, 16 px vertical padding) and then the "PROPIEDADES" section, whose header row is 24 px tall like the "OBJETOS" header. The inspector header's title row (icon + name) is at the same height as "OBJETOS" (fixed by hand after mlm-30 QA round 1 by changing the header padding from `py-3` to `py-4`); "PROPIEDADES" sits below the inspector header. Section titles, dividers and spacing look as before mlm-30 apart from the 8 px taller headers.
- **Automation notes**: Playwright: compare the inspector header title's vertical center with the "Objetos" `h2` after each step (re-check the exact offset once, the fix wasn't measured in a browser) and the height of the first `section > :first-child` (24). jsdom can assert the heading order (`Propiedades`, `Posición`, `Rotación`, `Acciones`) per selection kind.

## TC-editor-panel-14: Selection count label says "objeto(s)" for every type (MLM-37)
Regression: the subtitle under "Selección múltiple" or a group's name always said "N tableros", also for measuring tapes, guides, rails, shapes and texts, and had no singular.
- **Preconditions**: 2048x1144 viewport, `/project/<uuid>` open; a wood sheet A, a wood sheet B, a measuring tape M and a guide G (made with the Medir tool); A and B grouped as "Mueble 1"; a second group "Mueble 2" with a single object (group two objects, then delete one of them).
- **Steps**:
  1. Select the group "Mueble 1" in the objects list.
  2. Select "Mueble 2".
  3. Select M and G together (Ctrl/⌘ + click in the objects list).
  4. Select "Mueble 1", M and G together.
- **Expected**: 1: subtitle "2 objetos". 2: "1 objeto". 3: "2 objetos" (never "tableros"). 4: "4 objetos". The title stays the group name (1-2) or "Selección múltiple" (3-4).
- **Automation notes**: render `ObjectsInspector` with 1 and with 3 objects of mixed types and assert the subtitle reads "1 objeto" / "3 objetos".

## TC-editor-panel-15: "Ancho" and "Alto" follow a rotated sheet as placed (MLM-53)
Regression: after rotating a sheet 90° in X and then 90° in Z, "Ancho" showed the size along Z and "Alto" the size along X (the sheet's own width/height, ignoring the rotation).
- **Preconditions**: 2048x1144 viewport, `/project/<uuid>` open; one wood sheet A with Ancho 600, Alto 400, Espesor 15, selected; "Lista de cortes" available in the toolbar.
- **Steps**:
  1. Look at Ancho/Alto and the 3D dimension labels (no rotation).
  2. Rotate A +90° in X (Rotación section).
  3. Rotate A +90° in Z (now X 90°, Z 90°: lying flat, 400 along X).
  4. Open "Lista de cortes", compare, close it.
  5. Type Ancho 500 and press Enter.
  6. Type Alto 700 and press Enter.
  7. Undo (Ctrl/⌘ + Z) twice, then redo twice.
- **Expected**: 1: Ancho 600 (label along X 600), Alto 400. 2: still Ancho 600, Alto 400 (lying flat, 600 along X, 400 along Z). 3: Ancho 400, Alto 600; the label along X reads 400 and the one along Z 600 (the bug: before the fix Ancho showed 600). 4: Base 400, Altura 600, the same as the inspector. 5: the side along X becomes 500 (label 500), Ancho 500, Alto still 600. 6: the side along Z becomes 700, Alto 700, Ancho still 500. 7: each undo reverts one edit (Alto back to 600, then Ancho back to 400), and redo reapplies them.
- **Automation notes**: render `WoodSheetInspector` with `rotation` `{ x: 90, y: 0, z: 90 }` and props `width 600, height 400`; assert the Ancho input shows 400, the Alto input 600, and that changing it calls `onPropsChange({ height: value })`.

## TC-editor-panel-16: "Ancho"/"Alto" for every 90° placement (MLM-53)
- **Preconditions**: as TC-editor-panel-15, A unrotated. "Reset" means rotating back to X 0°, Y 0°, Z 0°.
- **Steps**:
  1. Rotate A +90° in Z (standing, 400 wide and 600 tall).
  2. Reset, rotate +90° in Y (side panel: 600 deep, 400 tall).
  3. Rotate +90° in Z (now Y 90°, Z 90°: side panel, 400 deep, 600 tall).
  4. Reset, rotate +180° in Z (upside down).
  5. Reset.
- **Expected**: 1: Ancho 400, Alto 600; the X label reads 400. 2: Ancho 600 (the depth, Z label 600), Alto 400. 3: Ancho 400 (Z label 400), Alto 600 (Y label 600). 4: Ancho 600, Alto 400 (no swap). 5: Ancho 600, Alto 400. In every step Ancho/Alto match the cutlist's Base/Altura. Espesor always reads 15.
- **Automation notes**: unit-test `isSheetSwappedByRotation` for these rotations: `{0,0,90}` true, `{0,90,0}` false, `{0,90,90}` true, `{0,0,180}` false, `{90,0,0}` false, `{90,0,90}` true.

## TC-editor-panel-17: Rails and shapes follow the same rule (MLM-53)
- **Preconditions**: as TC-editor-panel-15, but with a "Forma" S (Ancho 200, Alto 400, Espesor 200) and a "Riel telescópico" R (Ancho 500, Alto 12.5, Espesor 12.5) added with the toolbar instead of A.
- **Steps**:
  1. Select R as just added (it's created rotated Y 90°, running along Z).
  2. Rotate R +90° in Z.
  3. Select S, rotate +90° in Z.
  4. On S, type Ancho 300 and press Enter.
- **Expected**: 1: Ancho 500 (Z label 500), Alto 12.5, the same as before the fix. 2: the rail stands vertically; Ancho 12.5, Alto 500 (Y label 500). 3: Ancho 400 (X label 400), Alto 200. 4: the side along X becomes 300; Alto stays 200.
- **Automation notes**: same as TC-editor-panel-15 with `SheetLikeObject`s of type `shape` / `telescopic-rail`.
