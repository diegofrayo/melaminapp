# mlm-28: Rename the app from melamina-3d to Melaminapp

- **ID**: mlm-28
- **Type**: refactor
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: small
- **Ship**: branch + PR (the user asked for a branch and a PR)
- **Branch**: refactor/mlm-28-rename-app-to-melaminapp
- **Shipped**: https://github.com/diegofrayo/melaminapp/pull/7
- **Started**: 2026-10-19 20:54
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

> i renamed the app from melanima-3d to melaminapp. create a task for the current changes, create a branch and open a PR. qa agent is not needed. include all files

(The old name in the code was `melamina-3d`.)

## Problem

The user already renamed the app in the working tree (uncommitted). This task records that work after the fact so it ships on its own branch and PR; there is nothing new to implement. The scope, from the current working tree:

- **Package and dev server**: `package.json` (`name`, and the `portless --lan melaminapp` dev script), `next.config.ts` (`allowedDevOrigins: ["melaminapp.local"]`).
- **UI text (Intlayer)**: `src/app/metadata.content.ts` (page title), `src/features/pages/home/home.content.ts` (`metadataTitle`), `src/features/editor-toolbar/editor-toolbar.content.ts` (`appTitle`, `invalidSceneFile` error).
- **Scene file format**: `src/features/editor-3d/objects/scene-file.ts` (`SCENE_FILE_APP = "melaminapp"` and its error message); `src/features/editor-toolbar/components/scene-actions.tsx:236` (default export file name `melaminapp-<date>.json`).
- **Server / Supabase**: `src/features/server/projects/projects.service.ts` (`supabase.schema("melaminapp")` and the storage path `melaminapp/projects/<user_id>/...`), `projects.types.ts` (`app: "melaminapp"`, table comment), `projects.validators.ts` (`app === "melaminapp"`, error message).
- **Local storage**: `src/features/data-client/clients/local-storage/common/local-storage.db.ts` (draft keys `melaminapp:draft` and `melaminapp:draft:<projectId>`).
- **Docs and agent setup**: `README.md`, `CLAUDE.md`, `.claude/agents/coordinator.md`, `developer.md`, `qa.md`, `docs/plans/mlm-01-initial-implementation.md`, `docs/plans/mlm-14-editor-top-toolbar.md`, `docs/specs/editor-layout.md`, `docs/qa/editor-toolbar.md`, `docs/qa/objects-list.md`, and the task files `mlm-02`, `mlm-09`, `mlm-11` to `mlm-16`, `mlm-22` to `mlm-27` (GitHub repo URLs now point to `diegofrayo/melaminapp`).
- **Other modified files in the working tree**: `src/features/editor-panel/components/scene-objects-list.tsx`. The developer should check its diff when shipping; the user asked to include all files.

## Proposed approach

Ship the existing working-tree changes as they are, all files included, on the branch above with a PR titled `[mlm-28] Rename the app from melamina-3d to Melaminapp`. Don't change the code beyond what's needed for the checks to pass. The leftover references and compatibility points under **Open questions** are reported to the user; they're not fixed in this task unless the user decides so.

Rejected: shipping on `main` (the user asked for a branch and a PR).

## Acceptance criteria

- [x] No references to the old name (`melamina-3d`, `melamina_3d`, `Melamina 3D`) remain in `src/`, `package.json`, `next.config.ts`, `README.md`, `CLAUDE.md`, `.claude/agents/` or `docs/`, except historical ones where that makes sense (see Open questions for `supabase/`).
- [x] The app shows "Melaminapp" as the page title and in the toolbar; exported scene files have `"app": "melaminapp"` and the default name `melaminapp-<date>.json`.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.
- [x] All working-tree changes are included in the PR.

## Open questions

These were found while scoping; none blocks shipping the rename, but the first one breaks cloud projects until it's handled.

1. **Supabase schema mismatch.** `supabase/migrations/20261010000000_create_melamina_3d_projects.sql` still creates the `"melamina-3d"` schema (and its comment mentions the `melamina-3d/projects/...` storage path), and `supabase/config.toml:5` still has `project_id = "melamina-3d"`. The code now queries `supabase.schema("melaminapp")` and writes to `melaminapp/projects/...`. Unless the database was renamed by hand, cloud projects will fail to load/save. An already applied migration shouldn't be edited; the usual fix is a new migration (`alter schema "melamina-3d" rename to "melaminapp"`, plus updating the exposed schemas in the Data API settings) and moving the existing JSON files in the `dfrz-private` bucket (or keeping the old path for existing projects). Does the user want that as a follow-up task?
2. **Local drafts lost.** The draft keys changed from the old keys (presumably `melamina-3d:draft...`; the developer can confirm with `git diff`) to `melaminapp:draft...`, so drafts already saved in browsers are no longer found (the NOTE in `local-storage.db.ts` warns against changing them). Acceptable, or should a one-time migration of the old keys be added?
3. **Old exported scene files rejected.** `parseSceneFile` (`scene-file.ts:32`) and `projects.validators.ts:48` now accept only `app: "melaminapp"`, so files exported before the rename (`app: "melamina-3d"`) no longer import, and cloud scenes saved with the old `app` value may fail validation. Should both values be accepted?

## Notes

- Shipped as-is from the working tree; no code changes were made by the developer. QA was skipped at the user's request, so the task goes straight to `done` (Finished/Duration left empty).
- Old draft keys confirmed via `git diff`: `melamina-3d:draft` and `melamina-3d:draft:<projectId>`.
- `scene-objects-list.tsx`: unrelated cosmetic tweak to the objects list container classes (`gap-0.5 pr-2` → `gap-1.5 py-0.5 pr-2 pl-0.5`), shipped because the user asked to include all files.
- `supabase/` was not touched (see Open questions).

## QA review

Skipped at the user's request ("qa agent is not needed").
