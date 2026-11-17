# Templates admin ("/templates")

Manual test cases for the admin pages of the templates (task `MLM-81`): `/templates` lists the templates of the "Plantillas" library (create, rename, archive, reorder) and `/templates/<id>` edits one in the editor. Code: `src/features/pages/templates/`, `src/app/templates/`, `src/app/api/templates/[[...path]]/route.ts`, `src/features/server/admin.server.ts`, backend `src/projects/melaminapp/routes/templates/`, `plugins/admin.ts`. Spec: `docs/specs/templates-admin.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, the backend migration `20261117150000_create_melaminapp_templates.sql` applied, `MELAMINAPP_ADMIN_EMAIL` (backend) and `ADMIN_EMAIL` (melaminapp) set to the admin's email, signed in as the admin, and "Cajon basico" as the only template. "Another user" is any other signed-in account (a private window works).

## TC-templates-admin-01: Link on the home page
- **Steps**:
  1. As the admin, open the home page (`/`).
  2. Click "Plantillas".
  3. As another user, open `/`.
  4. Open any project (as the admin and as another user).
  5. As the admin, open `/` in a 440px-wide window (devtools device mode), then widen it to 1024px.
- **Expected**: Step 1: the header shows a "Plantillas" link (with the templates icon) before "Nuevo proyecto". Step 2: `/templates` opens. Step 3: there's no "Plantillas" link, only "Nuevo proyecto". Step 4: the editor's topbar has no link to `/templates` (regression: it used to be in the account controls, left of sign out). Step 5: at 440px there's no "Plantillas" link, only "Nuevo proyecto" (desktop only); at 1024px it shows up again.
- **Automation notes**: `loadHomePage` returns `isAdmin: true` only when the session's email is `ADMIN_EMAIL`.

## TC-templates-admin-02: Only the admin can open the pages
- **Steps**:
  1. As another user, open `/templates` and `/templates/<id of "Cajon basico">`.
  2. Signed out, open both URLs.
  3. As the admin, open `/templates/00000000-0000-0000-0000-000000000000` and `/templates/abc`.
  4. As another user, in the browser console run `fetch("/api/templates").then((r) => r.status)` and `fetch("/api/templates/public").then((r) => r.status)`.
- **Expected**: Steps 1–3: the 404 page every time. Step 4: `403` for `/api/templates` (the backend's admin check) and `200` for `/api/templates/public`.
- **Automation notes**: loaders return `null` when `isAdminSession` is false; backend `onRequest` hook of `plugins/admin.ts` throws `403`.

## TC-templates-admin-03: List page
- **Steps**:
  1. Open `/templates`.
  2. Click "Mis proyectos".
- **Expected**: Step 1: the title "Plantillas", a "Nueva plantilla" button, the description of the page and one row: a drag handle, "Cajon basico" with "Actualizada el <date>" under it, and a "⋯" menu. Step 2: the projects list (`/`) opens.

## TC-templates-admin-04: Create a template
- **Steps**:
  1. Click "Nueva plantilla".
  2. Leave the name empty; then type spaces only.
  3. Type "Mueble bajo" and click "Crear".
  4. Click the back arrow (right of the template name, tooltip "Volver a las plantillas").
- **Expected**: Step 1: a modal "Nueva plantilla" with a "Nombre" field. Step 2: "Crear" stays disabled. Step 3: the editor of the new template opens (`/templates/<new id>`) with an empty scene, the name "Mueble bajo" and "Todos los cambios guardados". Step 4: the list shows "Mueble bajo" last.
- **Automation notes**: `POST /melaminapp/templates` returns `201`, `position` = previous highest + 1.

## TC-templates-admin-05: Rename a template
- **Steps**:
  1. Open the "⋯" menu of "Mueble bajo" and click "Renombrar".
  2. Change it to "Mueble bajo 2" and click "Guardar".
  3. Reload the page.
  4. Open a project and open "Plantillas" (after giving the template a piece, see TC-templates-admin-08).
- **Expected**: Step 2: the modal closes and the row shows "Mueble bajo 2". Step 3: the name is kept. Step 4: the card is named "Mueble bajo 2".

## TC-templates-admin-06: Archive a template
- **Steps**:
  1. Open the "⋯" menu of "Mueble bajo 2" and click "Archivar".
  2. Click "Cancelar".
  3. Archive it again and click "Archivar".
  4. Open its old URL (`/templates/<id>`).
- **Expected**: Step 1: a dialog "¿Archivar "Mueble bajo 2"?" explaining it won't appear in the list or the editor anymore. Step 2: nothing changes. Step 3: the row disappears; after a reload it's still gone, and the "Plantillas" modal of any project doesn't show it. Step 4: the 404 page.

## TC-templates-admin-07: Reorder by dragging
- **Preconditions**: three templates: "Cajon basico", "T2", "T3" (in that order), each with at least one piece.
- **Steps**:
  1. Drag "T3" by its handle over the upper half of "Cajon basico" and drop it.
  2. Reload the page.
  3. Drag "Cajon basico" onto the lower half of "T2".
  4. Drag a row and drop it back on itself.
  5. Open "Plantillas" in a project.
- **Expected**: Step 1: while dragging, a blue line shows at the top of the row under the pointer, the dragged row looks faded; after the drop the order is "T3", "Cajon basico", "T2". Step 2: the order is kept. Step 3: "T3", "T2", "Cajon basico". Step 4: nothing changes and no request is sent. Step 5: the cards follow the same order.
- **Automation notes**: `PUT /api/templates/order` with every id in the new order; `reorder_templates` sets `position` 1..n.

## TC-templates-admin-08: Editor layout
- **Steps**:
  1. Open "Cajon basico" from the list.
  2. Look at the topbar and the bottom bar.
- **Expected**: Step 1: the editor opens with the drawer's 8 pieces, the template name "Cajon basico" with "Todos los cambios guardados" under it, and a disabled "Guardar". Undo is disabled. Step 2: topbar: "Melaminapp", the name/status/"Guardar", the back arrow, undo/redo, box selection/moving/Medir, the add buttons, the keyboard button and the account controls (sign out only). There are **no** new/import/export/copy JSON buttons, no "Ver la escena", no folder link to the projects and no "Plantillas" (presets) button. Bottom bar: no "Notas", "Lista de cortes" or "Tableros". The properties and objects panel is on the right, as in a project.

## TC-templates-admin-09: Save a template
- **Steps**:
  1. In "Cajon basico", change the width of "Frontal".
  2. Click "Guardar".
  3. Change something else and press Ctrl/⌘ + S.
  4. Reload the page.
  5. Undo both changes, then save.
- **Expected**: Step 1: the status turns "Cambios sin guardar" with an amber dot and "Guardar" becomes enabled. Step 2: the status goes back to "Todos los cambios guardados" and "Guardar" is disabled. Step 3: same, without clicking. Step 4: the page opens with both changes (no unsaved changes). Step 5: back to the original drawer, saved.
- **Automation notes**: `PUT /api/templates/<id>/scene` with `exportSceneFile()`; `updated_at` changes.

## TC-templates-admin-10: Leaving with unsaved changes
- **Steps**:
  1. Make a change without saving and click the back arrow.
  2. Choose to stay.
  3. Reload the page (F5) and choose to stay; then close the tab and choose to stay.
  4. Save, then click the back arrow.
- **Expected**: Steps 1 and 3: the browser asks whether to leave the page; staying keeps the editor with the change. Step 4: the list opens right away, without asking.

## TC-templates-admin-11: Save error
- **Steps**:
  1. Make a change, turn on "Offline" in the devtools network tab and click "Guardar".
  2. Turn "Offline" off and click "Guardar" again.
- **Expected**: Step 1: a red row under the toolbar says "No se pudo guardar la plantilla. Inténtalo de nuevo." and the status stays "Cambios sin guardar". Step 2: it saves and the red row disappears.

## TC-templates-admin-12: Copy pieces from a project into a template
- **Steps**:
  1. In a project, select some pieces and press Ctrl/⌘ + C.
  2. In a new template's editor, press Ctrl/⌘ + V and save.
  3. Open "Plantillas" in the project and insert the new template.
- **Expected**: Step 2: the pieces appear in the template (without the project's categories). Step 3: the card shows the pasted pieces and they're inserted like any other template.

## TC-templates-admin-13: Regression, project editor
- **Steps**:
  1. Open a project.
- **Expected**: The topbar and bottom bar are as before MLM-81: new/import/export/copy JSON, "Ver la escena" (saved project), the projects folder link, the "Plantillas" button, and "Notas", "Lista de cortes", "Tableros" in the bottom bar. Saving and autosave work as before.

## TC-templates-admin-14: Desktop only (narrow windows)
- **Preconditions**: signed in as the admin; a window 440px wide (devtools device mode) unless the step says otherwise.
- **Steps**:
  1. Open `/templates`.
  2. Click "Ver mis proyectos".
  3. Open `/templates/<id of "Cajon basico">`.
  4. At 2048px, open the same template, change a piece without saving, then narrow the window to 440px and widen it back.
  5. With the window at 440px (editor hidden), press Ctrl/⌘ + Z and Ctrl/⌘ + S.
  6. As another user, at 440px, open `/templates`.
- **Expected**: Steps 1 and 3: a centered message "Las plantillas no están disponibles en móviles", "Ábrelas desde un computador para editarlas." and a "Ver mis proyectos" button; no list, no editor and no flash of either before the message. Step 2: the projects list opens. Step 4: at 440px the message replaces the editor; back at 2048px the editor shows the change, still "Cambios sin guardar". Step 5: the editor's shortcuts are off: widening the window back shows the change still there (not undone) and "Cambios sin guardar" (not saved). Ctrl/⌘ + S may open the browser's own "save page" dialog, which is expected. Step 6: the 404 page (the admin check comes first).
- **Automation notes**: `useIsEditorSupported` mocked to `false` renders `TemplatesUnsupportedScreen`; toggling `true` → `false` → `true` keeps `TemplateEditorWorkspace` mounted.
