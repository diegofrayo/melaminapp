# mlm-24: Signed-out users lose categories when pasting after opening a new project URL

- **ID**: mlm-24
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/6 (`docs/tasks/mlm-22-objects-list-categories.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (mlm-22, round 1, out of scope):

> `src/features/pages/editor/hooks/use-scene-autosave.ts:72`: the scene id is the project id from the URL. Signed-out users share one local draft but get a new project id each time they open /, so a copy before and a paste after counts as another project and the copies go to the root. Repro: signed out, put an object in a category, copy it, go to / (redirects to a new id, same draft restored), paste: the copy lands at the root.

## Problem

`useSceneAutosave` always calls `editorCommands.setSceneId(projectId)` (`src/features/pages/editor/hooks/use-scene-autosave.ts:72`) with the id from the URL, while the draft it restores is keyed by `draftProjectId`, which is `null` for anonymous users (`:31`): every anonymous URL shows the same shared draft. `/` redirects anonymous users to `/project/<new uuid>`, so the same scene gets a different `sceneId` each visit.

`clipboardCommands.copyObjects` stores `sourceSceneId: sceneId` in the clipboard text (`src/features/editor-3d/api/clipboard-commands.ts:31`), and `pasteObjects` keeps the copies' categories only when `content.sourceSceneId === sceneId` (`:48`, `:53`). After the redirect the ids differ, so the copies are treated as coming from another project and go to the root of the objects list, although the categories exist in the scene.

Repro: signed out, create a category, move an object into it, select and copy it (Cmd/Ctrl+C), go to `/` (redirected to a new id, same draft restored), paste: the copy is at the root instead of in the category.

## Proposed approach

Make the scene id follow the draft, not the URL: in `use-scene-autosave.ts`, set the scene id to a fixed value for anonymous users (e.g. a `ANONYMOUS_SCENE_ID` constant next to `AUTOSAVE_DELAY_MS`, since `setSceneId` takes a `string`) and to `projectId` for signed-in users. Update the `NOTE` / hook comment to say the scene id identifies the draft.

Check while implementing: when an anonymous user signs in, `findDraft` moves the anonymous draft to the project id (`:99-114`), so clipboard texts copied before signing in will be treated as another project afterwards. That edge case is acceptable (same as today) unless the developer finds a cheap way to cover it.

Rejected: matching on category ids instead of the scene id in `pasteObjects` (keep a category when its id exists in the target scene): changes the mlm-22 paste rule in `editor-3d/api/`, and is not needed for this bug.

## Acceptance criteria

- [ ] Signed out: copy an object that is in a category, go to `/` (new project URL, same draft), paste: the copy is in the same category.
- [ ] Signed out: copy and paste on the same URL still keeps the category (no regression).
- [ ] Signed in: copying from project A and pasting in project B still puts the copies at the root; pasting in A (also after a reload) keeps the category.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
