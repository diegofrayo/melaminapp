# Editor panel

Manual test cases for the editor page's right side panel: the objects list ("Objetos"), the selection inspector and the shortcuts list ("Teclado y ratón"). Code: `src/features/editor-panel/`. Spec: `docs/specs/editor-layout.md` ("Side panel").

Unless a case says otherwise, the preconditions are: desktop window of at least 1440 × 900, `/project/<uuid>` open, shortcuts list collapsed.

A "long scene" below means a scene with at least 30 list rows (e.g. add 30 wood sheets with the toolbar, or import a scene JSON with 30+ objects, some of them grouped).

## TC-editor-panel-01: Objects list fills the panel when nothing is selected (long scene)
- **Preconditions**: long scene, nothing selected (click empty space in the 3D view or press Escape).
- **Steps**:
  1. Look at the side panel.
  2. Scroll with the mouse wheel over the objects list.
  3. Scroll with the mouse wheel over the "Teclado y ratón" header.
- **Expected**: Step 1: the objects section goes from "Objetos" down to just above the "Teclado y ratón" header, with no blank gap between the last visible row and the section's bottom border; the shortcuts header sits at the bottom of the panel. Step 2: only the list scrolls; the "Objetos" title and the shortcuts header stay in place. Step 3: nothing moves (the panel itself has no vertical scrollbar).
- **Automation notes**: needs real CSS layout (Playwright, not jsdom). Assert `aside.scrollHeight === aside.clientHeight`, `ul.scrollHeight > ul.clientHeight`, and `section.getBoundingClientRect().bottom === shortcutsRoot.getBoundingClientRect().top` (±1 px).

## TC-editor-panel-02: Objects section fills the panel with few objects or an empty scene
- **Preconditions**: nothing selected.
- **Steps**:
  1. Start a new scene (empty).
  2. Add two objects with the toolbar, then click empty space in the 3D view.
- **Expected**: Step 1: "Objetos" and the empty-scene message at the top; the section's bottom border sits right above the "Teclado y ratón" header at the bottom of the panel (the free space is inside the section). Step 2: the two rows at the top of the section, the same free space below them inside the section, shortcuts header still at the bottom.
- **Automation notes**: Playwright. With an empty scene, assert the empty-scene text is visible and the section bottom equals the shortcuts top (±1 px).

## TC-editor-panel-03: With a selection the list is capped and the inspector shows below it
- **Preconditions**: long scene.
- **Steps**:
  1. Click one object in the list.
  2. Ctrl/⌘ + click a second object in the list.
  3. Click a group row.
- **Expected**: In every step the list is 16rem (256 px) tall and scrolls internally, and the inspector for the selection (single object, multiple objects, group) is shown right below the objects section, as before mlm-18.
- **Automation notes**: Playwright. Assert `ul.clientHeight === 256` and the inspector section is visible and placed below the objects section. In jsdom, assert the `ul` has class `max-h-64` and not `flex-1` for each selection kind.

## TC-editor-panel-04: Switching layouts and following the 3D selection
- **Preconditions**: long scene, nothing selected, list scrolled to the top.
- **Steps**:
  1. In the 3D view, click an object whose row is near the end of the list.
  2. Press Escape (or click empty space in the 3D view).
  3. Click an object in the 3D view again.
- **Expected**: Step 1: the panel switches at once to the capped list with the inspector below, and the list scrolls so the selected row is visible. Step 2: the list grows back to fill the panel at once and the inspector disappears. Step 3: same as step 1.
- **Automation notes**: drive selection with `editorCommands.selectObject(id)` / `clearSelection`. Assert the selected row (`[data-list-item-id="<id>"]`) is within the list's visible rect after selection, and the `ul` classes switch between `max-h-64` and `flex-1` (and the section gains/loses `min-h-80 flex-1`).

## TC-editor-panel-05: Minimum list height on short windows or with the shortcuts expanded
- **Preconditions**: long scene, nothing selected.
- **Steps**:
  1. Expand "Teclado y ratón".
  2. Collapse it, and resize the browser window to about 600 px tall.
- **Expected**: In both steps the objects section stays at least 20rem tall (the list about 16rem, a bit less if the "Mostrar todo" button is shown) and the list scrolls internally, the panel gets a vertical scrollbar to reach the shortcuts, and the list never overlaps the shortcuts header or the shortcuts content.
- **Automation notes**: Playwright with `page.setViewportSize({ height: 600 })`. Assert `section.offsetHeight >= 320`, `ul.clientHeight >= 256` (no hidden objects), `aside.scrollHeight > aside.clientHeight`, and `ul.getBoundingClientRect().bottom <= shortcutsRoot.getBoundingClientRect().top`.

## TC-editor-panel-06: "Show all" button and empty-scene message stay in the objects section
- **Preconditions**: a scene with a few objects, nothing selected.
- **Steps**:
  1. Hide one object with its eye toggle.
  2. Click "Mostrar todo".
  3. Start a new scene.
- **Expected**: Step 1: the "Mostrar todo (1 …)" button appears inside the objects section, below the list and above the section's bottom border. Step 2: the object is visible again and the button disappears. Step 3: the empty-scene message shows inside the objects section.
- **Automation notes**: jsdom is enough: assert the button and the empty-scene paragraph are descendants of the "Objetos" `section`; spy `editorCommands.showAllObjects`.
