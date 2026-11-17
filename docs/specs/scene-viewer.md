# Scene viewer

A public, read-only view of a project's scene at `/viewer/[projectId]`, meant for phones. Added in `MLM-64`; selecting objects to read their properties was added in `MLM-65`. Anyone with the URL can see the scene, signed in or not, and nobody can change it there.

## Main files

- `src/features/pages/home/components/project-actions.tsx`: the "Ver la escena" dropdown item, which opens the viewer in a new tab.
- `src/features/pages/editor/components/project-viewer-link.tsx`: the eye button in the editor toolbar, which opens the viewer of the current saved project in a new tab.
- `src/app/viewer/[projectId]/page.tsx`: the route. An invalid id, or a project the backend doesn't find, is a 404.
- `src/features/pages/viewer/viewer.loader.server.ts`: reads the scene with `callBackend`, without a token.
- `src/features/pages/viewer/viewer.metadata.ts`: the tab title, `<project name> | Melaminapp`.
- `src/features/pages/viewer/viewer.page.tsx`: picks the local draft or the cloud scene, restores it in the editor store and renders `ViewerCanvas`.
- `src/features/pages/viewer/components/local-version-badge.tsx` (+ `viewer.content.ts`): the "Mostrando la versión local" label, shown when the scene comes from the draft.
- `src/features/editor-3d/scene/viewer-canvas.tsx`: the read-only 3D view and the selection.
- `src/features/editor-3d/scene/viewer-object-details.tsx` (+ `.content.ts`): the floating container with the properties of the selected object.
- `src/features/editor-3d/scene/viewer-object.tsx`, `viewer-action-group.tsx` and `viewer-action-transform.tsx` (+ `.content.ts`): each object, the groups with an action and the animated doors and drawers with their markers (`MLM-79`, see `object-actions.md`).
- Backend repo: `src/projects/melaminapp/routes/public-projects/` (see "Melaminapp" in its `docs/endpoints.md`).

## Data flow

1. The route calls `loadViewerPage`, which calls `GET /melaminapp/public/projects/<id>` in the backend, with no token. It's a server call, so `/api/projects/*` (the proxy) doesn't forward this route.
2. The backend finds the non-archived project and returns `{ name, groups, objects }`, with empty lists if the scene was never saved. The loader is wrapped in React's `cache`, so the page and its metadata share one backend call.
3. On the client, the page reads the local draft of the project (`dataClient.sceneDrafts.findByProjectId(projectId)`, `MLM-79`). If this browser has one, it restores the draft and shows the `LocalVersionBadge`; otherwise it parses the cloud scene with `parseSceneDocument` and restores it. Nothing is restored until the draft is read, so the cloud scene never flashes before the draft. A draft that can't be read counts as none.

So the owner sees their unsaved changes in the browser they edit in, and anyone else (another browser, a private window) sees the last cloud save. The anonymous draft (`null` id) is never used, and a project that isn't in the cloud is a 404 even when this browser has a draft for it (step 1 runs first, on the server). The tab title always uses the cloud name.

4. **Live updates** (`MLM-79`): the page subscribes to the draft with `dataClient.sceneDrafts.subscribe(projectId, onChange)`, built on the browser's `storage` event. The editor saves the draft about 500 ms after every change, so an editor open in another tab of the same browser updates the viewer without a reload. Each change goes through `editorCommands.refreshScene`, which is `restoreScene` but keeps the selected objects that still exist; the camera stays put, and open doors and drawers stay open (their state lives in components keyed by the object or group id). If the draft is deleted, the cloud scene comes back without the badge. The `storage` event never leaves the browser, so other devices keep what they loaded until they reload.

## Invariants

- **Nothing is saved.** The page only reads the local draft: it never writes it and never subscribes the draft or cloud autosave.
- **Nothing can be edited.** `ViewerCanvas` is separate from `EditorCanvas` on purpose: it mounts only `SceneEnvironment`, the visible objects (each with its own click handler), `ViewerObjectDetails` and `ZoomButtons`. The shortcuts, `SceneObjectNode` and the interaction controllers aren't mounted, so `selectObject` and `clearSelection` are the only editor commands input can reach. Don't add others here. Opening a door or a drawer (`object-actions.md`) only moves what's drawn: its open state lives in the viewer's components and never reaches the editor store.
- **Only the name and what's needed to render are public.** The notes, the board settings, the categories and the owner's id never leave the backend.
- **Every project is viewable by URL.** There's no per-project switch. Project ids are random UUIDs, and archiving a project is the only way to revoke its link.

## Selecting an object

A tap or click calls `editorCommands.selectObject(id, { mode: "single" })`, so it always selects that one object, even inside a group. A press that moved more than `MAX_TAP_MOVEMENT_PX` is a camera drag and is ignored. A tap on empty space clears the selection; R3F only reports it as missed when the pointer barely moved, so a drag on empty space keeps the selection.

`ViewerObjectDetails` shows the object's name, its `position` and the size from `getSize`, in millimeters and centimeters (`formatMeasurementDistance`). The size is the one before applying the rotation, the same as the editor, and dimensions equal to 0 are left out (e.g. a guide line shows only its position). It's plain text, with no inputs.

## Touch

`OrbitControls` handles touch: one finger rotates, two fingers pinch-zoom and pan. The page is sized with `h-dvh` so the mobile browser bars don't cut it. See "Supported viewports" in `editor-layout.md` for the phone width the viewer has to work at.

## Extending it

A new overlay goes in `ViewerCanvas`. If it needs more scene data, add it to `PublicProjectSceneDTOSchema` in the backend, and check that it's safe for anyone with the URL to see.
