# Project sync

Manual test cases for the conflict between a project's local draft and its cloud version (task `MLM-42`): when a saved project is opened and the draft in this browser differs from the cloud version, a modal shows both side by side and can't be closed until one is kept. Code: `src/features/pages/editor/hooks/use-scene-autosave.ts`, `src/features/pages/editor/components/scene-conflict-modal.tsx`, `scene-conflict-modal.utils.ts`, `sync-project-button.tsx`, `project-controls.tsx`. Spec: `docs/specs/project-sync.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, signed in, and a saved cloud project P with a few objects (e.g. three wood sheets A, B, C), opened in two browsers (or a normal and a private window, signed in to the same account). "Make a conflict" means: in browser 1 open P and wait for "Todos los cambios guardados"; in browser 2 open P, change A's width from 60 cm to 58 cm, add a shape and click "Guardar"; then reload P in browser 1, whose draft still has the old scene. Browser 1 is used for every check.

## TC-project-sync-01: The modal opens on a conflict and nothing loads behind it
- **Steps**:
  1. Make a conflict.
- **Expected**: right after the page loads, a modal titled "Este proyecto tiene dos versiones distintas" covers the editor. The 3D view behind it is empty (no A, B, C), the objects list is empty, and the project controls show no "Cambios sin guardar".
- **Automation notes**: mock `sceneDrafts.findByProjectId` with a draft that differs from `savedProject`; assert the modal is shown and `editorQueries.getSceneDocument()` is empty.

## TC-project-sync-02: Side-by-side diff
- **Steps**:
  1. Make a conflict.
  2. Look at the diff and scroll it.
- **Expected**: two columns, "Nube" on the left and "Este navegador" on the right, each with line numbers. A's `"width"` lines are on the same row: `580` (saved from browser 2) in red on the left, and `600` (this browser's draft) in green on the right. The shape's lines are only on the left (in red), with empty grey cells on the right. Long unchanged stretches show as "N líneas sin cambios" rows, with 3 unchanged lines around each change. Both columns scroll together, and long lines wrap instead of scrolling sideways.
- **Automation notes**: `buildSceneDiffRows` with two documents differing in one prop and one extra object; assert the paired row, the one-sided rows and the collapsed counts.

## TC-project-sync-03: The modal can't be dismissed
- **Steps**:
  1. Make a conflict.
  2. Press Escape.
  3. Click the dark backdrop outside the modal.
  4. Press Tab repeatedly.
- **Expected**: 2–3: the modal stays open. There's no close button. 4: the focus stays inside the modal (it cycles through the two buttons).

## TC-project-sync-04: Keep the cloud version
- **Steps**:
  1. Make a conflict.
  2. Click "Mantener la versión de la nube".
  3. Reload the page.
- **Expected**: 2: the modal closes and the editor shows the cloud scene (A is 58 cm, the shape is there). The status reads "Todos los cambios guardados", and Ctrl/⌘+Z does nothing (the undo history is empty). 3: no modal; the same scene loads.
- **Automation notes**: assert `sceneDrafts.save` was called with the cloud document and the scene equals it.

## TC-project-sync-05: Keep this browser's version
- **Steps**:
  1. Make a conflict.
  2. Click "Mantener la versión de este navegador".
  3. Reload the page.
  4. Reload P in browser 2.
- **Expected**: 2: while saving, both buttons are disabled and the clicked one reads "Guardando…". Then the modal closes and the editor shows this browser's scene (A is 60 cm, no shape), with "Todos los cambios guardados". 3: no modal. 4: browser 2 has a different draft now, so it shows the modal itself (keep the cloud version there to finish).
- **Automation notes**: assert `cloudProjects.saveScene` was called with `serializeSceneFile(localDocument)`.

## TC-project-sync-06: Saving this browser's version fails
- **Preconditions**: a conflict is showing.
- **Steps**:
  1. In the browser DevTools, set the network to "Offline".
  2. Click "Mantener la versión de este navegador".
  3. Set the network back to "No throttling" and click it again.
- **Expected**: 2: after the request fails, the modal stays open with the red message "No se pudo guardar la versión de este navegador en la nube. Inténtalo de nuevo o mantén la versión de la nube.", and both buttons are enabled again. 3: the error goes away, the save works and the modal closes as in TC-project-sync-05.
- **Automation notes**: make `cloudProjects.saveScene` reject; assert the error text and that the modal is still open.

## TC-project-sync-07: No modal when there's no conflict
- **Steps**:
  1. Open P in a browser where it's never been opened (no draft).
  2. Open P in a browser whose draft equals the cloud version (open it, wait for "Todos los cambios guardados", reload).
  3. Sign out and open the editor as an anonymous user.
  4. Signed in, click "Nuevo" to open a new project URL.
- **Expected**: no modal in any case; each loads as before (1–2 the cloud scene, 3 the anonymous draft, 4 an empty scene, or the anonymous draft right after signing in).

## TC-project-sync-08: Unsaved changes made in this browser are a conflict too
- **Preconditions**: P open in one browser only, "Todos los cambios guardados".
- **Steps**:
  1. Move an object (the status reads "Cambios sin guardar") and reload the page before the 5-minute cloud autosave.
- **Expected**: the modal opens, showing the moved object's position lines as changed. "Mantener la versión de este navegador" keeps the move and saves it to the cloud.

## TC-project-sync-09: Sync button without the ping (regression)
- **Steps**:
  1. Make a conflict and keep this browser's version.
  2. Look at the sync button (cloud with a down arrow) in the toolbar.
  3. In browser 2, change something and click "Guardar". In browser 1, click the sync button and confirm "Cargar".
- **Expected**: 2: no amber dot or ping on the button, and the status never reads "El proyecto actual no está sincronizado con su versión en la nube". 3: the confirmation dialog shows, and browser 1 then loads the cloud version, as before.
