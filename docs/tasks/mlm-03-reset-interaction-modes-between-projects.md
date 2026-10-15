# mlm-03: Reset the interaction modes when leaving a project

- **ID**: mlm-03
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-15
- **Source**: QA review of the mlm-02 branch `feat/mlm-02-moving-mode` (`docs/tasks/mlm-02-moving-mode.md`, QA review Round 1 in `docs/plans/mlm-02-moving-mode.md`)
- **Size**: small
- **Ship**: main
- **Shipped**:

## Request

QA finding (out of scope of mlm-02):

> Interaction modes carry over between projects. `src/features/editor-3d/store/interaction-store.ts:42-48` is a module-level store that's never reset, so `isMovingModeActive` and `isBoxSelectionActive` stay on when moving between projects with links (no full page reload). Repro: in a project, turn on moving mode, go to `/` with the account link, open another project: the button is still pressed. Box selection already behaved this way. Suggested: reset the interaction store when the editor page mounts or unmounts.

## Problem

- `useInteractionStore` (`src/features/editor-3d/store/interaction-store.ts:41-48`) is created once at module level and nothing resets it. Its state (`isMovingModeActive`, `isBoxSelectionActive`, `selectionRectangle`, `snapGuides`, `renamingObjectId`, `insertMenu`) survives client-side navigations.
- The editor page (`src/features/pages/editor/editor.page.tsx`) is keyed by `projectId`, which resets its React state, but not this module store. The scene itself is replaced through `sceneCommands.restoreScene` (`src/features/editor-3d/api/scene-commands.ts:22-25`), which doesn't touch the interaction store.
- Result: moving mode and box selection stay active (and the toolbar buttons stay pressed) in the next project opened without a full page reload. The rest of the transient state (an open insert menu, a rename in progress) could leak the same way.

**Repro**:
1. Sign in and open a project.
2. Turn on moving mode (toolbar button or `M`), and/or box selection.
3. Go to `/` with the account link, then open another project from the list.

**Expected**: both modes are off in the new project. **Actual**: they're still on.

## Proposed approach

1. In `interaction-store.ts`, extract the initial state into a constant and add a `resetInteractionState()` function that sets the store back to it.
2. Expose it through the public API (e.g. `editorCommands.resetInteractionState()` in `api/`), since nothing outside `api/` may touch the stores.
3. Call it from a cleanup effect in `EditorCanvas` (`src/features/editor-3d/scene/editor-canvas.tsx`), so the state is reset when the editor unmounts (leaving the project, or switching `projectId`). Doing it inside the feature keeps pages unaware of the store; calling it from `editor.page.tsx` instead is also acceptable.

Rejected: resetting only on mount (the leftover state would render for one frame first and the store would keep stale state while on `/`); resetting only the two mode flags (the insert menu and rename state can leak the same way).

## Acceptance criteria

- [ ] Turning on moving mode in a project, going to `/` via the account link and opening another project: moving mode is off (button not pressed, dragging an object orbits the camera).
- [ ] Same check for box selection: off in the next project (no crosshair cursor, button not pressed).
- [ ] Switching between `/project/<a>` and `/project/<b>` without a full reload also starts with both modes off.
- [ ] Within a single project, toggling the modes still works as before (toolbar buttons and shortcuts).
- [ ] No code outside `editor-3d/api/` (and the store itself) imports `interaction-store`.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
