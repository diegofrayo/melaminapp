# Scene viewer

A public, read-only view of a project's scene at `/viewer/[projectId]`, meant for phones. Added in `MLM-64`. Anyone with the URL can see the scene, signed in or not, and nobody can change it there.

## Main files

- `src/features/pages/home/components/project-actions.tsx`: the "Ver la escena" dropdown item, which opens the viewer in a new tab.
- `src/app/viewer/[projectId]/page.tsx`: the route. An invalid id, or a project the backend doesn't find, is a 404.
- `src/features/pages/viewer/viewer.loader.server.ts`: reads the scene with `callBackend`, without a token.
- `src/features/pages/viewer/viewer.metadata.ts`: the tab title, `<project name> | Melaminapp`.
- `src/features/pages/viewer/viewer.page.tsx`: restores the scene in the editor store and renders `ViewerCanvas`.
- `src/features/editor-3d/scene/viewer-canvas.tsx`: the read-only 3D view.
- Backend repo: `src/projects/melaminapp/routes/public-projects/` (see "Melaminapp" in its `docs/endpoints.md`).

## Data flow

1. The route calls `loadViewerPage`, which calls `GET /melaminapp/public/projects/<id>` in the backend, with no token. It's a server call, so `/api/projects/*` (the proxy) doesn't forward this route.
2. The backend finds the non-archived project and returns `{ name, groups, objects }`, with empty lists if the scene was never saved. The loader is wrapped in React's `cache`, so the page and its metadata share one backend call.
3. The page parses them with `parseSceneDocument` and calls `editorCommands.restoreScene`.

The viewer always shows the last version saved to the cloud, so edits that are only in a draft don't appear until the project is saved.

## Invariants

- **Nothing is saved.** The page never reads the local draft and never subscribes the draft or cloud autosave.
- **Nothing can be edited.** `ViewerCanvas` is separate from `EditorCanvas` on purpose: it mounts only `SceneEnvironment`, the visible objects (without handlers, always `isSelected={false}`) and `ZoomButtons`. The shortcuts, `SceneObjectNode` and the interaction controllers aren't mounted, so no input reaches an editor command. Don't add them here.
- **Only the name and what's needed to render are public.** The notes, the board settings, the categories and the owner's id never leave the backend.
- **Every project is viewable by URL.** There's no per-project switch. Project ids are random UUIDs, and archiving a project is the only way to revoke its link.

## Touch

`OrbitControls` handles touch: one finger rotates, two fingers pinch-zoom and pan. The page is sized with `h-dvh` so the mobile browser bars don't cut it. See "Supported viewports" in `editor-layout.md` for the phone width the viewer has to work at.

## Extending it

A new overlay goes in `ViewerCanvas`. If it needs more scene data, add it to `PublicProjectSceneDTOSchema` in the backend, and check that it's safe for anyone with the URL to see.
