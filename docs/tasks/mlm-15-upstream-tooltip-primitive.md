# mlm-15: Upstream the Tooltip primitive to @diegofrayo-pkg

- **ID**: mlm-15
- **Type**: refactor
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/4 (`docs/tasks/mlm-14-editor-top-toolbar.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

Out-of-scope finding from the QA review of mlm-14 (round 1, recorded in `docs/plans/mlm-14-editor-top-toolbar.md`, QA review section):

> mlm-14 added `src/components/primitive/tooltip/*` and an export at `src/components/primitive/index.ts:16` inside the vendored primitives folder, which is copied from `@diegofrayo-pkg`. Repro: re-syncing the primitives from the package drops the `Tooltip` export, and `pnpm build:ts` breaks. Fix: add the Tooltip to `@diegofrayo-pkg` upstream. Note that this involves a separate repo/package.

## Problem

The Tooltip primitive was added by mlm-14 and is on branch `feat/mlm-14-editor-top-toolbar` (PR #4), not yet on `main`. Start this task once mlm-14 is merged.

- `src/components/primitive/` is a vendored copy of the primitives from `@diegofrayo-pkg`. mlm-14 added a project-only primitive there: `tooltip/tooltip.tsx` (the `Tooltip` component wrapping Base UI's `@base-ui/react/tooltip`, plus `Tooltip.Provider` with a shared 300 ms delay), `tooltip/tooltip.styles.ts`, `tooltip/index.ts`, and the `export { default as Tooltip } from "./tooltip";` line at `src/components/primitive/index.ts:16`.
- `Tooltip` is imported from `~/components/primitive` by `src/features/editor-toolbar/components/toolbar-button.tsx`, and by `projects-link.tsx`, `sync-project-button.tsx`, `project-controls.tsx` and `account-controls.tsx` in `src/features/pages/editor/components/` (and `Tooltip.Provider` wherever mlm-14 mounted it).
- The package doesn't have this primitive, so the next re-sync of the vendored folder overwrites `index.ts` without the `Tooltip` export (and may delete the `tooltip/` folder). Every import above then fails and `pnpm build:ts` breaks.

**Repro**: re-sync `src/components/primitive/` from `@diegofrayo-pkg`, then run `pnpm build:ts`.

## Proposed approach

1. In the `@diegofrayo-pkg` repo (separate repository, outside this project): add the `tooltip` primitive with the same API as the vendored one (`Tooltip` with `children`, `content`, optional `side`; `Tooltip.Provider`), its styles, and its export from the primitives index. Follow that repo's own conventions and release process.
2. In this repo: re-sync `src/components/primitive/` from the updated package, and check that the synced `tooltip/` files and the `index.ts` export match what the app uses (if the upstream API changed, adapt the call sites listed above).

Rejected: moving the Tooltip out of the vendored folder into a project-owned folder (e.g. `src/components/`). It would avoid the sync problem, but the primitive is generic and belongs with the other primitives in the package.

## Acceptance criteria

- [ ] `@diegofrayo-pkg` contains the `tooltip` primitive and exports `Tooltip` from its primitives index.
- [ ] After re-syncing `src/components/primitive/` from the package, `src/components/primitive/index.ts` still exports `Tooltip` and the `tooltip/` folder is the package's copy (no local-only changes).
- [ ] Toolbar and project/account control tooltips behave as in mlm-14 (show on hover and focus after the delay, adjacent tooltips open instantly, Escape closes).
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
