# Editor panel

Manual test cases for the editor page's right side panel (task `mlm-19`, two-column layout): the objects column ("Objetos", always shown, at the right edge) and the properties column ("Propiedades", the selection inspector, only with a selection, placed between the 3D view and the objects column). The keyboard and mouse reference is no longer in the panel (see `docs/qa/editor-toolbar.md`, TC-editor-toolbar-11). Code: `src/features/editor-panel/`, `src/features/pages/editor/editor.page.tsx`. Spec: `docs/specs/editor-layout.md` ("Side panel", "Canvas sizing").

Unless a case says otherwise, the preconditions are: desktop window of at least 1440 × 900, `/project/<uuid>` open.

A "long scene" below means a scene with at least 30 list rows (e.g. add 30 wood sheets with the toolbar, or import a scene JSON with 30+ objects, some of them grouped).

## TC-editor-panel-01: Only the objects column with nothing selected (long scene)
- **Preconditions**: long scene, nothing selected (click empty space in the 3D view or press Escape).
- **Steps**:
  1. Look at the side panel.
  2. Scroll with the mouse wheel over the objects list.
  3. Scroll with the mouse wheel over the "Objetos" title.
- **Expected**: Step 1: the panel is 320 px wide and shows only the objects column; it spans from just below the toolbar to the bottom of the window; no "Teclado y ratón" anywhere in the panel. Step 2: only the list scrolls; the "Objetos" title stays in place. Step 3: nothing moves (neither the panel nor the page has a vertical scrollbar).
- **Automation notes**: needs real CSS layout (Playwright, not jsdom). Assert `getByRole("complementary")` width is 320, `getByRole("region", { name: "Objetos" })` is the only region inside it, `queryByRole("region", { name: "Propiedades" })` is null, `ul.scrollHeight > ul.clientHeight`, the region's bottom equals `window.innerHeight` (±1 px) and `queryByText("Teclado y ratón")` inside the panel is null.

## TC-editor-panel-02: Objects column with few objects or an empty scene
- **Preconditions**: nothing selected.
- **Steps**:
  1. Start a new scene (empty).
  2. Add two objects with the toolbar, then click empty space in the 3D view.
- **Expected**: Step 1: "Objetos" and the empty-scene message at the top of the column; the column still spans the full height (blank space below inside the section). Step 2: the two rows at the top of the column, the same blank space below them, still a single 320 px column.
- **Automation notes**: Playwright. With an empty scene, assert the empty-scene text is visible inside the "Objetos" region and the region's height equals the viewport height minus the toolbar height (±1 px).

## TC-editor-panel-03: Properties column for each selection kind
- **Preconditions**: long scene with at least one group, nothing selected.
- **Steps**:
  1. Click one object row in the list.
  2. Ctrl/⌘ + click a second object row.
  3. Click a group row.
  4. Click empty space in the 3D view.
- **Expected**: Steps 1–3: a 320 px "Propiedades" column appears to the left of the objects column (panel 640 px, the 3D view narrower) with the same inspector as before for a single object (step 1), several objects (step 2) and a group (step 3). The objects column keeps its left edge, width and list scroll position in every step. Step 4: the properties column disappears at once (no animation), the panel is 320 px again and the 3D view widens back.
- **Automation notes**: drive selection with `editorCommands.selectObject(id)` / `selectGroup` / `clearSelection` or by clicking rows. Playwright: assert the objects region's `getBoundingClientRect().left` and `ul.scrollTop` are unchanged between steps, and the "Propiedades" region's width is 320. jsdom is enough for presence: `getByRole("region", { name: "Propiedades" })` exists for steps 1–3 and is absent after step 4, and it is the previous sibling of the "Objetos" region.

## TC-editor-panel-04: Properties column scrolls on its own
- **Preconditions**: a scene with a group of several objects; window about 700 px tall.
- **Steps**:
  1. Select the group (click its row).
  2. Scroll with the mouse wheel over the properties column down to its last section.
  3. Scroll with the mouse wheel over the objects list.
- **Expected**: Step 2: only the properties column scrolls; the objects column and the page don't move. Step 3: only the list scrolls; the properties column keeps its scroll position.
- **Automation notes**: Playwright with `page.setViewportSize({ height: 700 })`. Assert `propertiesRegion.scrollHeight > propertiesRegion.clientHeight`, scroll it with `mouse.wheel` and check the objects region's rect and `ul.scrollTop` are unchanged, and `document.scrollingElement.scrollTop === 0`.

## TC-editor-panel-05: Selecting in the 3D view follows the list and resizes the 3D view
- **Preconditions**: long scene, nothing selected, list scrolled to the top, moving mode off.
- **Steps**:
  1. In the 3D view, click an object whose row is near the end of the list.
  2. Press Escape.
  3. Click the same object again in the 3D view.
- **Expected**: Step 1: the properties column appears, the 3D view gets 320 px narrower and the list scrolls so the selected row is visible. Step 2: the selection clears, the properties column disappears and the 3D view widens back. Step 3: same as step 1. In every step a cube still looks like a cube (no stretching), and after each change clicking an object in the 3D view selects the object under the pointer.
- **Automation notes**: Playwright only (WebGL). Assert the selected row (`[data-list-item-id="<id>"]`) is within the list's visible rect, the canvas width changes by 320 px, and `canvas.width / canvas.height` equals the canvas element's CSS aspect (times DPR) after each change.

## TC-editor-panel-06: Press and drag an unselected object in moving mode (regression for mlm-19 round 1)
- **Preconditions**: two wood sheets apart, nothing selected, moving mode on.
- **Steps**:
  1. Press the left button on one wood sheet and, without releasing, move the pointer a few pixels, then hold still.
  2. Release, then drag it a bit more.
  3. Undo (Ctrl/⌘ + Z).
- **Expected**: Step 1: the object is selected, the properties column appears and the 3D view narrows (the scene shifts on screen, so the object is no longer exactly under the pointer), but the object's position (see the inspector's Posición inputs) doesn't change by more than one 10 mm snap step; it doesn't jump tens of centimeters. Step 2: the object follows the pointer's travel (at the offset left by the narrowing). Step 3: one undo per drag restores the previous position.
- **Automation notes**: Playwright only (WebGL). Read the inspector's X / Elevación / Z inputs right after pointerdown + a 400 ms wait and after a 4 px `mouse.move`; assert the delta is below ~20 mm. Then `mouse.move` 50 px more and assert the position changed (the drag still works). Verified in round 2 with headless Chromium at 1440x900: 0 mm after 4 px, then -100 / -80 mm (X / Z) after 54 px.

## TC-editor-panel-07: Box selection, resize handles and dragging after the width change
- **Preconditions**: two wood sheets apart, one of them selected (panel at 640 px).
- **Steps**:
  1. Turn moving mode on and drag the selected sheet.
  2. Turn moving mode off and drag a resize handle of the selected sheet.
  3. Turn box selection on and drag a rectangle around only the other sheet; then click empty space and draw a rectangle around both.
- **Expected**: Step 1: the sheet stays under the pointer. Step 2: the handle resizes the face under the pointer. Step 3: the rectangle selects exactly the sheets inside it, in both panel widths (640 px with a selection, 320 px after clearing it).
- **Automation notes**: Playwright only (WebGL). Same assertions as TC-editor-toolbar-08 with the panel at 640 px.

## TC-editor-panel-08: "Show all" button and empty-scene message stay in the objects column
- **Preconditions**: a scene with a few objects, nothing selected.
- **Steps**:
  1. Hide one object with its eye toggle.
  2. Click "Mostrar todo".
  3. Start a new scene.
- **Expected**: Step 1: the "Mostrar todo (1 …)" button appears inside the objects column, below the list. Step 2: the object is visible again and the button disappears. Step 3: the empty-scene message shows inside the objects column.
- **Automation notes**: jsdom is enough: assert the button and the empty-scene paragraph are descendants of the "Objetos" region; spy `editorCommands.showAllObjects`.

## TC-editor-panel-09: Shift and fast moves while the 3D view narrows (regression for mlm-19 round 1)
- **Preconditions**: one wood sheet on the floor, nothing selected, moving mode on.
- **Steps**:
  1. Press the left button on the sheet and immediately move the pointer ~40 px to the right in one quick motion, then release.
  2. Undo (Ctrl/⌘ + Z), click empty space to deselect.
  3. Press on the sheet, wait until the properties column appears, move ~30 px, hold Shift and move the pointer ~40 px up, release Shift and move ~30 px to the right, release the button.
  4. Undo once.
- **Expected**: Step 1: the sheet moves a few centimeters to the right following the pointer, never a jump of tens of centimeters. Step 3: holding Shift doesn't make the sheet jump, it only goes up (Elevación grows, X/Z unchanged); releasing Shift doesn't jump either (at most one 10 mm snap step) and the sheet moves on the floor plane again at the new height. Step 4: the whole drag is undone in one step (Elevación 0, original X/Z).
- **Automation notes**: Playwright only (WebGL). Same position reads as TC-editor-panel-06 (inspector inputs). Use `keyboard.down("Shift")`/`up("Shift")` between `mouse.move` calls; assert each mode switch changes the position by less than ~20 mm and the vertical phase only changes Elevación.
