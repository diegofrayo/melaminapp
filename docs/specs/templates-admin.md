# Templates admin ("/templates")

The admin edits the templates of the "Plantillas" library (`presets.md`) from the app: `/templates` lists them, and `/templates/<id>` opens one in the editor. Nobody else can see these pages. Added in `MLM-81`.

## Who is the admin

- **Next.js**: `ADMIN_EMAIL` (server-only, optional). `isAdminEmail` / `isAdminSession` in `src/features/server/admin.server.ts` compare it with the session's email, case-insensitive. When it isn't set, nobody is the admin.
- **Backend**: `MELAMINAPP_ADMIN_EMAIL`. `plugins/admin.ts` answers `403` to anyone else on every `/melaminapp/templates/*` route. This is the real check; the Next.js one only hides the pages and the link.
- **Entry point**: the home page (projects list) shows a "Plantillas" link (icon `PRESETS`) to `/templates` in its header, before "Nuevo proyecto", only to the admin: `loadHomePage` returns `isAdmin` (`isAdminEmail`), so the email never reaches the browser. The editor has no link to `/templates`.
- **Pages**: the two templates loaders return `null` for anyone but the admin, and the routes call `notFound()`, so other users and anonymous visitors get the 404 page.

## Desktop only

Like the editor, the templates pages need 1024px or more (`useIsEditorSupported`, the `lg` breakpoint).

- **Home link**: hidden below `lg` (`hidden lg:inline-flex`).
- **Narrow windows**: `TemplatesPage` and `TemplateEditorPage` render nothing until the width is known, then either the page or `TemplatesUnsupportedScreen` (`components/templates-unsupported-screen.tsx`): "Las plantillas no están disponibles en móviles", a hint to open them on a computer and "Ver mis proyectos" (link to `/`).
- **Editor on resize**: like `EditorPage`, `TemplateEditorPage` never mounts the editor on a narrow window, and once mounted only hides it (`hidden` / `contents`), so unsaved changes survive a resize. While hidden, its shortcuts are off (`EditorCanvas`'s `areShortcutsEnabled`, and `TemplateControls`' `areShortcutsEnabled` for Ctrl/⌘ + S).
- The list page has no state worth keeping, so it simply switches between the list and the message.

## Storage

Table `melaminapp.templates` (`id`, `name`, `scene jsonb`, `position`, timestamps, `archived_at`), created by the backend migration `20261117150000_create_melaminapp_templates.sql`, which also seeds "Cajon basico" (the template that used to be bundled in `editor-3d/presets/data/`). The scene is the same document the editor exports (`exportSceneFile`). RLS is on with no policies: only the backend's service role reaches the table. Details: `docs/endpoints.md` ("Templates") and `docs/database-schema.md` in the backend repo.

## Main files

- `src/app/templates/page.tsx`, `src/app/templates/[templateId]/page.tsx`: thin routes (loader + page, `notFound()`).
- `src/features/pages/templates/`: the list page (`templates.page.tsx`, loader, metadata, content) and its components: `templates-list.tsx` (native drag and drop), `template-actions.tsx` (rename, archive), `template-name-modal.tsx` (create and rename).
- `src/features/pages/templates/pages/template-editor/`: the editor page, `hooks/use-template-scene.ts` (open + save), `hooks/use-leave-confirmation.ts` (`beforeunload`), `components/template-controls.tsx` (name, status, "Guardar"), `components/template-back-link.tsx`.
- `src/app/api/templates/[[...path]]/route.ts`: the proxy. `GET /api/templates/public` goes to `/melaminapp/public/templates` without a token; the rest go to `/melaminapp/templates/*` with the session's token. Only `[]`, `["order"]`, `[<id>]` and `[<id>, "archive" | "scene"]` are forwarded.
- `src/features/data-client/clients/next-api/routes/templates/`: `dataClient.templates` (`findAllPublic`, `findAll`, `create`, `update`, `archive`, `saveScene`, `reorder`).

## List page

- Shows the non-archived templates by `position`, the same order as the modal. Each row has a drag handle, the name and the last update (a link to its editor), and a menu with "Renombrar" and "Archivar".
- **Create**: "Nueva plantilla" asks for a name, creates an empty template at the end (`position` = highest + 1) and opens its editor (full page load).
- **Rename**: a modal; the row updates in place.
- **Archive**: after a confirmation the row disappears. The template also disappears from the modal, and its URL gives a 404. Templates are never deleted.
- **Reorder**: dragging a row by its handle and dropping it on the upper/lower half of another row places it before/after it (a blue line shows where). The new order shows up right away and is saved with `reorder` (every id in the new order); if that fails, the previous order comes back with an error.

## Editor page

The same layout as the project editor (`editor-layout.md`): `EditorToolbar` and `EditorBottomToolbar` with `variant="template"`, `EditorCanvas` and `EditorPanel`.

- **Toolbar**: the `projectsLink` slot holds the back link (`ARROW_LEFT`, to `/templates`) and the `projectControls` slot holds `TemplateControls`. `variant="template"` hides the scene file actions (new, import, export, copy JSON) and the "Plantillas" button. No viewer link, no projects link, no `onNewScene`. Everything else (undo/redo, modes, add buttons, shortcuts, account controls) works as in a project.
- **Bottom bar**: `variant="template"` hides "Notas", "Lista de cortes" and "Tableros"; the measure and tape inputs stay.
- **Opening**: `useTemplateScene` parses the scene sent by the loader once (`parseSceneDocument`), restores it (`restoreScene` clears the undo history) and sets the scene id to `template-<id>`. No local draft is read or written.
- **Unsaved changes**: the saved snapshot (`serializeSceneDocument`) is compared with the open scene, only once the scene id is the template's (before that the editor still has the previous scene). The status reads "Cambios sin guardar" (with an amber dot) or "Todos los cambios guardados".
- **Saving**: only with "Guardar" or Ctrl/⌘ + S (`useSaveShortcut`), disabled without changes. It sends `exportSceneFile()` to `saveScene`; the document is read before the request, so changes made while saving stay unsaved. A failure shows "No se pudo guardar la plantilla…" in the toolbar's error row.
- **Leaving**: with unsaved changes, `useLeaveConfirmation` registers `beforeunload`, so closing, reloading or navigating away asks the browser's confirmation. The back link does a full page load in that case (a client-side navigation wouldn't fire `beforeunload`); without changes it's a normal link.
- **Copying from a project**: import/export are hidden, but copy/paste works between tabs through the system clipboard (`clipboard.ts`).

## Invariants

- A template only changes for users when the admin saves it. There's no autosave.
- What users get of a template is only its `groups` and `objects` (`presets.md`); the categories, notes and board settings of its scene are stored but never used.
- The Next.js admin check is never trusted on its own: every write goes through the backend's admin check.
