# Project sync

Manual test cases for the conflict between a project's local draft and its cloud version (task `MLM-42`): when a saved project is opened and the draft in this browser differs from the cloud version, a modal shows both side by side and can't be closed until one is kept. Code: `src/features/pages/editor/hooks/use-scene-autosave.ts`, `src/features/pages/editor/components/scene-conflict-modal.tsx`, `scene-conflict-modal.utils.ts`, `project-controls.tsx`. Spec: `docs/specs/project-sync.md`.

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

## TC-project-sync-09: No button to load the cloud version
- **Steps**:
  1. Make a conflict and keep this browser's version.
  2. Look at the toolbar after the scene file actions (new, import, export, copy JSON).
  3. In browser 2, change something and click "Guardar". In browser 1, reload the page.
- **Expected**: 1: the status never reads "El proyecto actual no está sincronizado con su versión en la nube". 2: only the eye button ("Ver la escena") is there; there's no cloud-with-a-down-arrow button. 3: the conflict modal opens, and "Mantener la versión de la nube" loads browser 2's change.

## TC-project-sync-10: Session and projects list through the backend
- **Preconditions**: `backend` running with `SUPABASE_PUBLISHABLE_KEY` set, and melaminapp with `BACKEND_URL` pointing to it.
- **Steps**:
  1. Sign in with a magic link.
  2. Open `/`.
  3. Leave the tab open until the access token expires (about an hour), then reload.
  4. Sign out and open `/`.
- **Expected**: 2: the list shows the same projects as before the migration, most recently updated first, without the archived ones. 3: the session stays active and the list loads. 4: you land on a new `/project/<uuid>` as an anonymous user.

## TC-project-sync-11: Create, rename, save, reopen and archive
- **Steps**:
  1. In a new project, add an object and save it with the name `Mueble 1.5m`.
  2. Reload the page.
  3. Rename it to `Mesa ñandú, v2`, then reload.
  4. Change something, click "Guardar" and reload.
  5. Archive it from the projects list, then open its URL again.
- **Expected**: 2–4: the scene opens with every change and "Todos los cambios guardados". 5: it's gone from the list, and its URL opens an empty new project.

## TC-project-sync-12: Projects saved before the migration keep their scene (regression)
- **Preconditions**: a project saved before the backend migration, ideally one whose name has a dot or an accent.
- **Steps**:
  1. Open it from the projects list.
  2. Save it and reload.
- **Expected**: 1: it opens with its scene, not empty. 2: nothing changes, and the storage folder of the user doesn't get a second file for that project.

## TC-project-sync-13: Scene over 1 MiB
- **Preconditions**: a scene whose exported JSON is over 1 MiB (copy and paste objects until it is; check the size of the exported file).
- **Steps**:
  1. Click "Guardar" and reload.
- **Expected**: it saves without errors and reopens complete.

## TC-project-sync-14: Requests without access
- **Steps**:
  1. Signed out, run `fetch("/api/projects").then((r) => r.status)` in the console.
  2. Call the backend directly: `curl -i <BACKEND_URL>/melaminapp/projects`, then again with `-H "Authorization: Bearer junk"`.
  3. Signed in as user A, open the URL of a project of user B.
  4. Signed in, run `fetch("/api/projects/..%2f..%2fwkt%2fexercises").then((r) => r.status)` in the console.
- **Expected**: 1 and 2: `401`. 3: an empty new project, never B's scene. 4: `404`.

## TC-project-sync-15: Projects after the schema rename (regression)
- **Preconditions**: the steps in `docs/rename-melamina-3d-schema.md` of the `backend` repo are done, signed in, with at least one cloud project saved before them.
- **Steps**:
  1. Open the projects list.
  2. Open a project saved before the rename.
  3. Change something, click "Guardar" and reload.
  4. Create a new project, save it, then archive it.
  5. Open `/viewer/<project id>` of the project from step 2 in a private window.
- **Expected**: 1: every project is listed. 2: it opens with its scene. 3: the change is kept. 4: it's created and archived without errors. 5: the scene is shown.

## TC-project-sync-16: Duplicate a project from the projects list
- **Preconditions**: a saved cloud project P named `Cocina` with a few objects in groups, a category, notes and changed board settings ("Tableros"), saved with "Guardar". The latest backend is deployed (or running locally).
- **Steps**:
  1. Open `/` and note P's "Actualizado el" date.
  2. Open P's actions dropdown (the "⋯" button).
  3. Click "Duplicar".
  4. Open the new project.
  5. Go back to `/`.
- **Expected**: 2: the dropdown shows "Ver la escena", "Renombrar", "Duplicar" (copy icon) and "Archivar", in that order. 3: the dropdown closes, you stay on `/`, and `Cocina (copia)` appears at the top of the list with the current date; P is still listed with its old date. 4: the editor opens `/project/<new id>` (different from P's) with the same objects, groups, category, notes and board settings as P, with no conflict modal and "Todos los cambios guardados". 5: both projects are listed.

## TC-project-sync-17: The copy and the source are independent
- **Preconditions**: P and its copy from TC-project-sync-16.
- **Steps**:
  1. In the copy, delete an object, click "Guardar" and rename it to `Cocina v2`.
  2. Open P.
  3. Archive the copy from the projects list, then open P again.
- **Expected**: 2: P still has every object and its name is `Cocina`. 3: P opens as before.

## TC-project-sync-18: Unsaved changes of the source aren't copied
- **Steps**:
  1. Open P, move an object and leave the page without clicking "Guardar" (the controls show "Cambios sin guardar").
  2. On `/`, duplicate P and open the copy.
- **Expected**: the copy has the object where it was at P's last cloud save, not where it was moved. Opening P again still shows the moved object (its draft is untouched).

## TC-project-sync-19: Names of the copies
- **Steps**:
  1. Create a project with one object, save it and rename it to a 100-character name (e.g. `a` repeated 100 times).
  2. Duplicate it from the projects list.
  3. Duplicate `Cocina (copia)`.
- **Expected**: 2: the copy is named with the first 92 characters of the name followed by ` (copia)` (100 characters in all; the list truncates it with an ellipsis), and it opens with the object. 3: the new copy is `Cocina (copia) (copia)`.

## TC-project-sync-20: Duplicating can't be clicked twice, and errors
- **Steps**:
  1. In DevTools, set the network throttling to "Slow 3G", click "Duplicar" on P, and reopen the dropdown right away.
  2. Set DevTools offline, click "Duplicar" on P.
  3. Go back online and duplicate P.
  4. Run `fetch("/api/projects/00000000-0000-0000-0000-000000000000/duplicate", { method: "POST" }).then((r) => r.status)` in the console.
- **Expected**: 1: "Duplicar" looks faded and does nothing while the copy is in progress; only one copy appears. 2: the red message "No se pudo duplicar el proyecto. Inténtalo de nuevo." shows above the list and no copy appears. 3: the message goes away and the copy appears. 4: `404`.

