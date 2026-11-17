# Project sync (local drafts and cloud saves)

How the editor page keeps the scene in two places, a draft in the browser and a cloud project in Supabase, and what happens when they differ. Added in `MLM-42`, which replaced the old "out of sync" flag (the sync button's amber ping and the "no sincronizado" status) with a conflict modal. The toolbar button that loaded the cloud version mid-session (`sync-project-button.tsx`) was removed later: to get the cloud version of a project saved from another browser, reload the page and keep the cloud version in the conflict modal.

## Main files

All under `src/features/pages/editor/`:

- `hooks/use-scene-autosave.ts`: opens the scene of the editor URL, saves it as a local draft 500 ms after every change, and detects and resolves conflicts (`sceneConflict`, `keepSceneVersion`).
- `hooks/use-cloud-autosave.ts`: saves a saved project to Supabase every 5 minutes while it has unsaved changes (driven by `components/project-controls.tsx`).
- `stores/current-project-store.ts`: the open cloud project (`id`, `name`) and `savedSnapshot`, the scene as it was last saved, used to detect unsaved changes.
- `components/scene-conflict-modal.tsx` (+ `.content.ts`): the conflict modal, rendered by `editor.page.tsx` while `sceneConflict !== null`.
- `components/scene-conflict-modal.utils.ts`: `buildSceneDiffRows`, the pure side-by-side line diff (uses the `diff` package, jsdiff).
- `editor.loader.server.ts`: reads the cloud project and its scene file from the backend, for every page load of a signed-in user.

## Backend

Cloud projects are served by the `backend` repo (`src/projects/melaminapp/`, routes under `/melaminapp/projects`). Next.js only keeps session management, because only it can refresh the session cookies.

```
Browser ---> Next /api/projects/* (proxy) ---> Fastify /melaminapp/projects/*
Next loaders --------------------------------> Authorization: Bearer <token>
```

- `src/app/api/projects/[[...path]]/route.ts`: the proxy. It reads the token with `getAccessToken` (`supabase.server.ts`), forwards the body as it is and answers with plain JSON, so the `next-api` client doesn't know about the backend.
- `src/features/server/backend.client.ts`: `callBackend`, used by the proxy and the page loaders. It unwraps `{ status, data }`, and turns an error into `ApiError`: a 4xx keeps its status and the backend's `error.details` as the message; anything else is a generic 500.
- `GET /melaminapp/public/projects/<id>` is the only route without a token, used by the viewer's loader (see `scene-viewer.md`). It isn't forwarded by the proxy.
- `GET /melaminapp/projects/<id>` returns `{ project, scene }`, the single call the editor loader makes. The browser only uses `GET .../scene`.
- The templates (`MLM-81`) follow the same pattern with their own proxy, `src/app/api/templates/[[...path]]/route.ts` → `/melaminapp/templates/*` (admin only). `GET /api/templates/public` is the one proxied call without a token (→ `/melaminapp/public/templates`, the "Plantillas" library). See `templates-admin.md`.

Invariants:

- The proxy only forwards `[]`, `[<project id>]` and `[<project id>, "archive" | "duplicate" | "scene"]`, and answers 404 to the rest. The path is part of the backend URL, so forwarding anything else could send the user's token to other backend routes (`..` segments).
- `getAccessToken` doesn't verify the token; the backend does on every request, and uses it for the database, so RLS applies. The loaders still call `supabase.auth.getUser()` first, so a revoked session opens the page as anonymous instead of failing.
- To add an endpoint: add the route in the backend; add its shape to `isProjectsPath` if it's a new path; the `next-api` client calls it as usual.

## Opening a project

`useSceneAutosave` runs once per page (the page is keyed by `projectId`):

1. It reads the draft (`dataClient.sceneDrafts.findByProjectId`). A signed-in user has one draft per project. An anonymous user has a single draft (`null` project id), which moves to the project id when they sign in on a new project.
2. It parses the cloud scene that the loader sent (`parseSceneDocument`). The draft data mapper parses drafts the same way, so the two are compared after the same normalization.
3. It then takes one of three paths:
   - **No saved project** (anonymous user or new project): `clearCurrentProject()` and restore the draft, or an empty scene.
   - **Saved project, no draft or the draft equals the cloud scene**: `setCurrentProject` with the cloud scene, then restore the draft, or the cloud scene if there's no draft.
   - **Saved project whose draft differs** (compared with `serializeSceneDocument`): a conflict. See below.

Restoring a scene sets the editor's scene id, calls `editorCommands.restoreScene` (which clears the undo history) and subscribes the draft autosave.

## Conflicts

On a conflict the hook doesn't restore either version. It clears the current project, empties the editor scene (the editor store outlives the page, so the previous project's scene would otherwise stay), and doesn't subscribe the draft autosave. Nothing can be edited or saved over either version until the user chooses. It then sets `sceneConflict` (`projectId`, `cloudDocument`, `localDocument`), and the page shows `SceneConflictModal`.

The modal:

- **Can't be dismissed.** It's rendered with `visible` always `true`, and its `onCloseHandler` ignores Escape and backdrop clicks. It has no close button and goes away only when a version is kept (it unmounts when `sceneConflict` becomes `null`).
- **Diff**: both scenes as pretty-printed JSON (`{ categories, groups, objects, notes, boardSettings }`, 2-space indent), diffed by line. The cloud version is on the left, the local one on the right. Removed lines followed by added lines share rows, so a changed value reads as one line per side. Unchanged stretches keep 3 lines of context next to each change, and the rest collapse into a "N líneas sin cambios" row. It's a single CSS grid in one scroll container, so both sides always scroll together, and long lines wrap.
- **Buttons**: "Mantener la versión de la nube" and "Mantener la versión de este navegador". Both are disabled while a choice is being saved, and the clicked one reads "Guardando…". If the save fails, the modal stays open with an inline error, and either choice can be tried again.

`keepSceneVersion(version)` makes both copies equal before opening the project:

- `"cloud"`: saves the cloud scene as the draft (`sceneDrafts.save`).
- `"local"`: uploads the draft to the cloud (`cloudProjects.saveScene` with `serializeSceneFile(localDocument)`).

Then it calls the pending restore: `setCurrentProject` with the kept scene (so the project shows no unsaved changes), restore it, subscribe the draft autosave, and clear `sceneConflict`. A reload right after doesn't show the modal again.

## Project notes

The project notes (`MLM-45`, see "Bottom toolbar" in `editor-layout.md`) are part of the `SceneDocument` (`notes: string`), so they follow the same paths as the objects: the draft autosave (`subscribeToScene` also fires when the notes change), `serializeSceneDocument` (saving notes marks the project as having unsaved changes), the cloud save and autosave (`exportSceneFile` includes them), the backend's scene routes (which default them to `""`), and the conflict diff.

The board settings of the "Tableros" modal (`MLM-56`, `boardSettings`, see `boards-layout.md`) take the same paths as the notes: `subscribeToScene` fires when they change, `serializeSceneDocument` includes them (changing them marks the project as having unsaved changes), and the backend's scene routes return them as stored (`null` when missing; the editor fills in the defaults with `parseSceneDocument`). The backend keeps `boardSettings` only when it's an object, without checking its fields.

## Duplicating a project

The projects list (`src/features/pages/home/`, the `/` route) has a "Duplicar" item in each project's actions dropdown (`components/project-actions.tsx`, `MLM-69`). It calls `dataClient.cloudProjects.duplicate(projectId)`, which is `POST /api/projects/<id>/duplicate` → backend `POST /melaminapp/projects/<id>/duplicate` (201 with the new `CloudProject`).

- The backend does the whole copy (`ProjectService.duplicate`): it inserts a new row (new id) named `<name> (copia)`, with the source name cut so it fits 100 characters (`getDuplicatedProjectName`), and copies the source's scene file in storage to the new project's path. A source that was never saved gives a copy without a file, which opens empty. If the file copy fails, the new row is archived and the request fails, so no empty copy is listed.
- The copy is the **last cloud save** of the source. A local draft of the source with unsaved changes isn't copied, and the copy gets no draft of its own, so it opens straight from the cloud (no conflict).
- The source isn't changed (name, scene, `updatedAt`).
- `HomePage` puts the returned project first in its list (it's the most recently updated, matching the loader's order); the user stays on the page. While the request runs, the item is disabled (`Dropdown.Item`'s `disabled` prop) so it can't be clicked twice. A failure shows `duplicateError` in the page's error row.

## Invariants

- A draft that differs from its cloud project is never shown, edited or autosaved before the user resolves the conflict, so neither version is overwritten by accident.
- After a conflict is resolved, the draft and the cloud scene are equal and `savedSnapshot` matches the scene.
- The cloud autosave only runs for a saved project with unsaved changes. There's no out-of-sync guard any more, because a conflict can't outlive the page load.
- Anonymous users and new projects never get a conflict (there's no cloud version).

## Extending it

- A different diff view (e.g. a per-object change list) only needs a new builder next to `buildSceneDiffRows`. The modal receives both documents.
- Detecting conflicts mid-session (e.g. a save from another browser) would need a fresh `cloudProjects.findScene` call, since the loader's scene is only read at page load.
