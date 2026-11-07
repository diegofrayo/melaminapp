# Editor toolbar

Manual test cases for the editor page's top toolbar (task `mlm-14`): the app title, project controls, projects link, scene actions, interaction modes, icon-only add buttons, account controls and the error row moved from the side panel to a full-width bar above the 3D view and the panel. Code: `src/features/editor-toolbar/`, `src/features/pages/editor/editor.page.tsx`, `src/features/pages/editor/components/{project-controls,projects-link,project-viewer-link,account-controls}.tsx`, `src/components/primitive/tooltip/`. Spec: `docs/specs/editor-layout.md`.

Unless a case says otherwise, the preconditions are: desktop window of at least 1440 × 900, `/project/<uuid>` open.

## TC-editor-toolbar-01: Layout and order, signed out
- **Preconditions**: signed out, new project (open `/`, which redirects to `/project/<uuid>`).
- **Steps**:
  1. Look at the top of the page from left to right.
  2. Look at the side panel.
- **Expected**: Step 1: one row: "Melaminapp", separator, the project name (no status line, no "Guardar"), separator, new scene, import, export, copy JSON (no sync button), separator, undo, redo, separator, box selection, moving mode, separator, five icon-only buttons (Tablero, Riel telescópico, Forma, Cinta métrica, Texto icons), empty space, the keyboard button ("Teclado y ratón", since mlm-19), separator, "Iniciar sesión" at the far right. No projects link and never two separators next to each other. The toolbar spans the canvas and the panel. Step 2: the panel starts with "Objetos" (no "Melaminapp", no icon row, no "Añadir" section) and has no "Teclado y ratón" (since mlm-19 it is in the toolbar). The page has no scrollbar.
- **Automation notes**: render `EditorPage` with `isSignedIn=false`, mock `dataClient.auth.findCurrentUser` → `null`. Assert the `banner` (`header`) contains the buttons in that DOM order; `queryByRole("link", { name: "Mis proyectos" })` is null; the separators (`[aria-hidden]` spans) that are visible (`toBeVisible` needs real CSS; in jsdom assert the projects-link wrapper is `:empty`). The panel `complementary` landmark's first heading is "Objetos".

## TC-editor-toolbar-02: Layout and order, signed in
- **Preconditions**: signed in, an existing cloud project open.
- **Steps**:
  1. Look at the toolbar from left to right.
- **Expected**: "Melaminapp" | project name with the status line under it (amber dot while there are unsaved changes) and "Guardar" beside it | projects (folder) link | new, import, export, copy JSON, "Ver la escena" (eye; the cloud sync button was removed) | undo, redo | box selection, moving mode | the five add buttons ... keyboard button ("Teclado y ratón") | sign out icon at the far right. One separator between each group.
- **Automation notes**: mock `findCurrentUser` → user, `useCurrentProjectStore` with a project. Assert DOM order of the controls by accessible name.

## TC-editor-toolbar-03: Add buttons are icon-only, named and show a tooltip
- **Steps**:
  1. Hover the first add button and wait ~300 ms.
  2. Move the mouse to the next add buttons one by one.
  3. Tab to an add button with the keyboard.
  4. Press Escape.
  5. For each of the five add buttons: click it, then click an empty point of the floor (for "Cinta métrica", click two points of the floor). Then press Ctrl/⌘ + Z once.
- **Expected**: Step 1: a dark tooltip "Tablero" appears below the button, above the canvas. Step 2: each tooltip ("Riel telescópico", "Forma", "Cinta métrica", "Texto") opens instantly when moving between adjacent buttons. Step 3: the focused button shows its tooltip. Step 4: the tooltip closes. Step 5: since MLM-44 the button only starts the placement (pressed style) and the click on the floor adds that object type there (selected, listed in "Objetos"; see `docs/qa/object-placement.md`); one undo removes only the last added object. The buttons show only the icon (no text, no plus icon).
- **Automation notes**: `within(getByRole("group", { name: "Añadir" })).getAllByRole("button")` has 5 items with names in registry order and no text content besides the svg. `userEvent.hover` + `findByRole("tooltip")` or `findByText("Tablero")` in the portal. Spy `editorCommands.startPlacement` and assert it's called with each type.

## TC-editor-toolbar-04: Tooltips on every icon-only control, no native title
- **Preconditions**: signed in, saved project with unsaved changes, something to undo.
- **Steps**:
  1. Hover each icon-only control in the toolbar: projects link, new, import, export, copy JSON, sync, undo, redo, box selection, moving mode, sign out.
  2. Hover "Guardar", the status line and the project name.
  3. Tab through the toolbar with the keyboard.
  4. Undo until nothing is left to undo, then hover the disabled undo button. Save so "Guardar" is disabled and hover it.
  5. Inspect the toolbar's DOM.
- **Expected**: Step 1: each shows its label (e.g. "Deshacer (Ctrl/⌘ + Z)", "Mis proyectos", "Cerrar sesión"). Step 2: "Guardar proyecto (Ctrl/⌘ + S)", the full status text (also when it's truncated) and "Doble clic para renombrar". Step 3: each focused control shows its tooltip (the status line is not focusable, so it shows on hover only). Step 4: record whether the disabled buttons show their tooltip (browsers may not fire hover on disabled buttons; before mlm-14 they showed a native `title`). Step 5: no element in the toolbar has a `title` attribute; triggers have no wrapper element around them.
- **Automation notes**: `expect(header.querySelectorAll("[title]")).toHaveLength(0)`. Hover each trigger and assert the tooltip text. The disabled case needs a real browser (Playwright), jsdom fires events on disabled buttons.

## TC-editor-toolbar-05: Ctrl/⌘ + S and the first-save popover anchored to "Guardar"
- **Preconditions**: signed in, new project (not saved yet), one wood sheet added.
- **Steps**:
  1. Press Ctrl/⌘ + S.
  2. Press Escape, then click "Guardar".
  3. Type a name and submit.
  4. Move the sheet and press Ctrl/⌘ + S.
  5. With no unsaved changes, press Ctrl/⌘ + S.
- **Expected**: Steps 1 and 2: the browser's save dialog doesn't open; the name popover opens right below "Guardar", aligned to its right edge. Step 3: the project is created, the status turns to "all saved", the popover closes. Step 4: the scene is saved (status updates, amber dot disappears). Step 5: nothing happens.
- **Automation notes**: mock `dataClient.cloudProjects.create/saveScene`. `userEvent.keyboard("{Control>}s{/Control}")` and assert the popover dialog appears; assert the save button's element is the popover anchor (Playwright: compare bounding boxes, popover top ≈ button bottom + 8 px).

## TC-editor-toolbar-06: Double-click rename and status truncation
- **Preconditions**: signed in, saved project named with 60+ characters, unsaved changes.
- **Steps**:
  1. Look at the project block.
  2. Double-click the name, type a new name, press Enter.
  3. Hover the status line.
- **Expected**: Step 1: the name and status are each on one line, cut with an ellipsis; the block doesn't push the other groups out of the row. Step 2: the rename input appears in place; the new name is saved. Step 3: its tooltip shows the full status; the amber dot stays. (The "no sincronizado" status was removed in MLM-42: a draft that differs from the cloud version is resolved by the conflict modal, see `docs/qa/project-sync.md`.)
- **Automation notes**: mock `cloudProjects.update`; assert `renameCurrentProject` result in the store. Truncation is visual (Playwright: `scrollWidth > clientWidth` on the status span).

## TC-editor-toolbar-07: Error row
- **Preconditions**: signed in, saved project.
- **Steps**:
  1. Import an invalid `.json` file.
  2. Import a valid scene file.
  3. Go offline (DevTools) and click "Guardar".
  4. Go online and click "Guardar".
  5. Go offline, click sync and confirm. Then go online and click "Guardar" successfully.
  6. While an error is shown, look at the bottom of the 3D view and of the side panel.
- **Expected**: Step 1: a red row under the toolbar shows `"<file>" no es un archivo de escena válido de Melaminapp.`. Step 2: the row disappears. Step 3: the save error shows in the row. Step 4: it disappears. Step 5: the sync error shows, and a successful save doesn't clear it. Step 6: the canvas and panel shrink to make room for the row; nothing is cut off at the bottom of the window (viewcube, last panel section reachable by scrolling). Regression check for mlm-14 QA round 1: before the fix the canvas kept its pixel height and its bottom ~25 px were hidden below the window.
- **Automation notes**: mock `cloudProjects.saveScene`/`findScene` to reject. Assert the row's text and that it's removed after success. Step 6 needs a real browser: assert the canvas wrapper's `getBoundingClientRect().bottom <= window.innerHeight`.

## TC-editor-toolbar-08: Canvas sizing and hit-testing below the toolbar
- **Steps**:
  1. Add two wood sheets apart. Select one, turn moving mode on and drag it; check it follows the cursor.
  2. Turn box selection on and drag a rectangle around both.
  3. Right-click empty floor and on an object.
  4. Drag a resize handle.
  5. Make the window shorter and taller, then narrower and wider.
- **Expected**: Steps 1–4: the dragged object stays under the cursor, the rectangle selects exactly the objects inside it, the insert/context menu opens at the cursor and inserts where clicked, the handle resizes the right face. Step 5: the 3D view and panel always fill the space below the toolbar exactly (no part cut off at the bottom, no page scrollbar); the viewcube stays visible in the bottom-right.
- **Automation notes**: Playwright only (WebGL). Compare the canvas bounding box with `window.innerHeight - toolbarHeight` after `page.setViewportSize`.

## TC-editor-toolbar-09: Narrow window
- **Steps**:
  1. Make the window ~900 px wide.
  2. Scroll the toolbar horizontally.
- **Expected**: The toolbar stays one row (no wrapping), scrolls horizontally, the project name truncates first; the page itself doesn't scroll horizontally.
- **Automation notes**: Playwright: toolbar row `scrollWidth > clientWidth`, row height stays 48 px, `document.documentElement.scrollWidth === innerWidth`.

## TC-editor-toolbar-10: Scene actions behave as before
- **Steps**:
  1. Click new scene, cancel; click again and confirm (signed out, then signed in).
  2. Export the scene; copy the JSON.
  3. Toggle box selection and moving mode with the buttons and with `B` / `M`.
- **Expected**: Step 1: the dialog opens; signed out, confirm clears the scene; signed in, it goes to `/project/new`. Step 2: a `<project name or melaminapp-date>.json` file downloads; the copy icon turns into a check for 2 s and its tooltip reads "JSON copiado". Step 3: the buttons' pressed state follows and the modes are exclusive.
- **Automation notes**: spy `editorCommands.clearScene`, `window.location.assign`, `copyToClipboard`; fake timers for the 2 s reset.

## TC-editor-toolbar-11: Shortcuts button and modal
- **Preconditions**: run once signed out and once signed in.
- **Steps**:
  1. Look at the right end of the toolbar, then hover and Tab-focus the keyboard button.
  2. Click it.
  3. Click "Cerrar". Reopen it and press Escape. Reopen it and click the dark backdrop outside the popup.
  4. Resize the window to about 600 px tall and open it again.
- **Expected**: Step 1: a keyboard icon after the flexible space, then a separator, then the account controls; its tooltip and accessible name are "Teclado y ratón" (no native `title`). Step 2: a modal titled "Teclado y ratón" with the same sections and rows as the old panel collapsible ("Ratón", "Teclado", …; keys in `kbd` boxes, actions beside them) and a "Cerrar" button at the bottom right. Step 3: each action closes the modal, and reopening shows the same content. Step 4: the popup fits the window; the list scrolls inside it while the title and "Cerrar" stay visible.
- **Automation notes**: jsdom: `getByRole("button", { name: "Teclado y ratón" })` exists for both `isSignedIn` values and is followed in DOM order by the account controls; click it and assert `getByRole("dialog", { name: "Teclado y ratón" })` contains every `section.title` and `item.keys` of `EDITOR_SHORTCUTS_LIST`; close with the "Cerrar" button, `userEvent.keyboard("{Escape}")` and a click on the backdrop and assert `queryByRole("dialog")` is null each time. Playwright for step 4: `page.setViewportSize({ height: 600 })`, assert the "Cerrar" button is in the viewport and the list container has `scrollHeight > clientHeight`.

## TC-editor-toolbar-12: Editor shortcuts are blocked while a dialog is open
- **Preconditions**: a scene with two objects, one of them selected (properties column shown).
- **Steps**:
  1. Open the shortcuts modal and press Escape.
  2. Open it again and press Delete, Backspace, Ctrl/⌘ + Z, Ctrl/⌘ + Shift + Z, B, M, an arrow key, and paste (Ctrl/⌘ + V) a copied scene object JSON. Close it with "Cerrar".
  3. Click the new-scene button (confirmation dialog) and press Delete and B; cancel the dialog with Escape.
  4. With no dialog open, press B, Escape, Escape, then select an object and press Delete.
- **Expected**: Step 1: the modal closes and the object stays selected (the properties column stays). Step 2: nothing happens in the scene: the object isn't deleted or nudged, no undo/redo, the box selection and moving mode buttons don't change, nothing is pasted. Step 3: same, and the Escape only closes the confirmation dialog (the selection stays). Step 4: shortcuts work as before: B turns box selection on, the first Escape leaves box selection, the second clears the selection, Delete deletes the selected object.
- **Automation notes**: jsdom: render the editor page, select an object with `editorCommands.selectObject`, open the modal and dispatch `keydown` events (`userEvent.keyboard`) with focus inside the dialog; assert `editorQueries.getSelectedObjectIds()` and `getObjects()` are unchanged, and spy `editorCommands.undo`, `redo`, `toggleBoxSelection`, `toggleMovingMode`, `removeObjects`, `nudgeObjects`, `pasteObjects`. Dispatch a `paste` event inside the dialog with `clipboardData` text and assert no object is added. Then close the dialog and assert the same keys do act.

## TC-editor-toolbar-13: Tab title with the project name
- **Preconditions**: signed in, a saved project named "Cocina".
- **Steps**:
  1. Open the project from the projects list. Reload the page.
  2. Double-click the project name in the toolbar and rename it to "Cocina 2".
  3. Click the new-scene button (signed in, it opens `/project/new`) and look at the tab. Save the new scene with the name "Baño".
  4. Sign out and open `/project/<a new uuid>`.
- **Expected**: Step 1: the tab title is "Cocina - Melaminapp", right after the load and after the reload (no "Melaminapp" flash after a reload). Step 2: the title changes to "Cocina 2 - Melaminapp" without reloading. Step 3: an unsaved new scene shows "Melaminapp"; after the first save it shows "Baño - Melaminapp". Step 4: "Melaminapp".
- **Automation notes**: Playwright: `expect(page).toHaveTitle("Cocina - Melaminapp")` after `goto`, then rename through the toolbar and assert the new title.

## TC-editor-toolbar-14: Button to open the project viewer
- **Preconditions**: signed in, a saved project named "Cocina" with some objects.
- **Steps**:
  1. Open the project and hover the eye icon right after the scene file actions (new, import, export, copy JSON).
  2. Click it.
  3. Back in the editor, click "Guardar" after a change, then reload the viewer tab.
  4. Open `/project/new` (unsaved scene) and save it with a name. Then sign out.
- **Expected**: Step 1: the tooltip reads "Ver la escena" (no native `title`). Step 2: `/viewer/<project id>` opens in a new tab and shows the project's saved scene; the editor tab stays open. Step 3: the viewer shows the change. Step 4: the eye icon isn't shown on the unsaved scene, appears right after the first save, and disappears when signed out.
- **Automation notes**: jsdom: with a session and a current project, `getByRole("link", { name: "Ver la escena" })` has `href="/viewer/<id>"` and `target="_blank"`; with no user or no project, `queryByRole("link", { name: "Ver la escena" })` is null.
