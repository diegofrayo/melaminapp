# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Melaminapp is a browser-based 3D editor for designing melamine furniture (a simpler SketchUp for personal projects). Next.js 16 + React 19, Three.js via React Three Fiber + drei, Zustand, Tailwind 4 + Base UI, Intlayer (Spanish only, no locale prefix in URLs), Supabase for auth and cloud projects. Package manager is pnpm. `docs/plans/mlm-01-initial-implementation.md` has the original design rationale and roadmap; known bugs and pending work are tracked as tasks in `docs/tasks/`.

The app is desktop-only and not meant to be responsive: the smallest supported viewport is 1024x768, and layout issues below it are out of scope (see "Supported viewports" in `docs/specs/editor-layout.md`).

## Commands

- `pnpm dev`: dev server through `portless` (served at `melaminapp.local`). Without portless: `pnpm exec next dev`.
- `pnpm build:ts`: type-check (uses TypeScript 7 from the `typescript-7` alias package, `tsc --noEmit`).
- `pnpm lint`: ESLint. `pnpm format`: Prettier on `src/`.
- `pnpm build`: production build.
- `pnpm script:detect-dead-code`: knip.

There is no test suite yet. The Husky pre-commit hook runs `build:ts`, then lint-staged (Prettier + ESLint on staged `src/**/*.{ts,tsx}`), then `build`, so all three must pass for a commit to go through. Commits where every staged file is a `.md` file skip the hook with `git commit --no-verify`.

Required env vars (validated in `src/constants/index.ts`): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `WEBSITE_URL`.

## Lint rules that shape the code

ESLint is strict (`eslint.config.mts`): kebab-case filenames everywhere under `src/` (middle extensions like `.definition.ts` are allowed), explicit function return types, `import type` for types, max 3 params per function (use an object param), max 300 lines per file and 150 per function, no negated conditions / `else` after `return`. Path aliases: `~/*` → `src/*`, `@diegofrayo-pkg/*` → `src/lib/@diegofrayo-pkg/*` (a vendored copy of the author's shared utilities package).

## Architecture

### Editor (`src/features/editor-3d/`)

- **The scene is plain data**: `SceneObject`s and `SceneGroup`s (types in `objects/scene-object.types.ts`), all sizes and positions in **millimeters**, rotations in 90° steps. The UI displays centimeters (`core/units.ts`).
- **`core/`** is pure TypeScript (no React/Three): box math, rotation/axis mapping, snapping, placement.
- **`store/`** holds Zustand stores (`editor-store` = scene + selection, `history-store` = undo/redo, `interaction-store`, clipboard). History snapshots the immutable `objects`/`groups` arrays; every scene mutation must call `recordChange()` first (optionally with a `coalesceKey` to merge rapid edits), or wrap multi-step changes like drags in `beginTransaction()`/`endTransaction()`.
- **`api/` is the only way to read or change the scene.** `editorCommands`, `editorQueries` and the hooks in `api/hooks.ts` are the public API; nothing outside `api/` (including the editor panel and pages) should touch the stores directly. Code outside the feature imports from `~/features/editor-3d` (its `index.ts`).
- **`objects/` is the plugin point.** Each object type (`wood-sheet`, `telescopic-rail`, `shape`, `measuring-tape`, `text`) is a self-contained folder with `*.definition.ts` implementing `ObjectDefinition` (`objects/object-definition.types.ts`: defaults, optional `defaultRotation`, `getSize`/`setSize`, resizable axes, 3D `Component` rendered at the origin, `Inspector`, optional `MultipleInspector`), plus its types, constants and `*.content.ts`. Box-like types (`telescopic-rail`, `shape`) have no component of their own: they reuse the wood sheet's `Component` and inspectors and differ only in defaults and `resizableAxes`. A new type is added by creating the folder, adding it to the `SceneObject` union and registering it in `objects/registry.ts`. `objects/scene-file.ts` parses/validates imported scene JSON.
- **`interactions/`**: direct manipulation in the 3D view (move, resize handles, box selection, snapping guides), built on the generic `use-drag-interaction.ts`.
- **`scene/`**: the R3F canvas, environment, per-object nodes, selection box/dimension labels, zoom.
- **`shortcuts/`**: keyboard shortcuts and their displayed list.

### Editor panel (`src/features/editor-panel/`)

DOM side panel on the right of the editor page, a row of two 320px columns: the properties column (inspectors), always shown (an empty state titled "Ningún objeto seleccionado" when nothing is selected), then the objects column (objects list with drag-to-reorder) at the right edge; the panel is 640px and the 3D view takes the rest. It never touches Three.js; it talks to the editor only through `editorCommands`/queries/hooks.

### Editor toolbar (`src/features/editor-toolbar/`)

DOM top bar of the editor page, above the 3D view and the panel: app title, slots filled by the page (project controls, projects link, account controls, extra actions like sync, error message, export file name, `onNewScene`), the scene actions (new/import/export/copy JSON, undo/redo, box selection/moving mode), icon-only add buttons per object type, a keyboard button that opens the keyboard and mouse shortcuts in a modal, and a red error row below it. Icon-only buttons use the `Tooltip` primitive instead of `title`. Like the panel, it never touches Three.js and talks to the editor only through `~/features/editor-3d`. Layout details: `docs/specs/editor-layout.md`.

### Pages and routes

- `src/app/` routes are thin: they call a server loader and render a page component from `src/features/pages/<page>/` (`*.loader.server.ts`, `*.page.tsx`, page-specific components, hooks and stores).
- `/` lists the signed-in user's projects; anonymous users are redirected to `/project/<new uuid>`. `/project/[projectId]` is the editor; the page is keyed by `projectId` so its state resets between projects.
- The editor page autosaves a local draft after every change (`use-scene-autosave`) and, for signed-in users with an existing cloud project, saves to Supabase every 5 minutes while there are unsaved changes (`use-cloud-autosave`).

### Data access

- **Client side**: everything goes through the `dataClient` facade in `src/features/data-client/` (see the `data-layer` skill). Repositories are defined as interfaces in `common/types.ts` (`auth`, `cloudProjects`, `sceneDrafts`). Scene drafts live in local storage (signed-in users get one per project id; anonymous users share a single draft keyed by `null`); auth and cloud projects always go through the app's Next.js API routes via the `next-api` client.
- **Server side**: `src/app/api/**/route.ts` handlers use `src/features/server/` — `createSupabaseServerClient()` (cookie-based session), `getAuthenticatedUser`, `parseJSONBody`, `ApiError` + `handleApiError`, validators and `ProjectsService`. Auth is Supabase magic links.
- **Supabase**: projects live in the `"melamina-3d".projects` table (RLS, per-user, no deletes — projects are archived). Each project's scene is a JSON file in the `dfrz-private` storage bucket at `melaminapp/projects/<user_id>/<project-name>-<project-id>.json`. Migrations are in `supabase/migrations/`.

### i18n

User-facing text lives in Intlayer `*.content.ts` files next to the code that uses it, not inline in components.

## Project skills

Skills in this setup encode the author's conventions and should be applied when relevant: `react-guidelines` (any `.tsx`), `typescript-guidelines` (file naming, object params/returns), `data-layer` (anything in `src/features/data-client/`).

## Agents

Sessions start as the `coordinator` agent (`.claude/settings.json`), which delegates to the project agents in `.claude/agents/`. The coordinator is read-only: it never writes files or runs commands (the only exception is read-only `linearis` commands to look up Linear issues, projects and documents), and only routes work to the subagents and reports back. Files are the hand-off between them:

- `project-manager` → records every implementation request as a task spec in `docs/tasks/<key>.md` (status, request, problem, approach, acceptance criteria). Each task gets a sequential ID (`mlm-01`, `mlm-02`, …) and its key is `<id>-<slug>` (e.g. `mlm-02-moving-mode`), used for the task file and the plan. Branches are `<type>/mlm-<n>-<task-name-in-kebab-case>`, lowercase with the number not zero-padded (e.g. `feat/mlm-9-group-ungroup-in-context-menu`). Larger work also gets a plan with tasks in `docs/plans/<key>.md`, linked from the task. It also turns QA's out-of-scope findings into backlog tasks (`Status: todo`) in `docs/tasks/`, and maintains the agent setup (`.claude/agents/*.md`, this Agents section, `docs/specs/agents-workflow.md`) when the user asks to change how the team works (no task file).
- `developer` → implements the task spec (and plan tasks) in `src/`, keeps the task/plan status current, stamps the task's **Started** time the first time it starts working on it, documents how the app works in `docs/specs/`, and ships with the `ship-changes` skill (global, from `@diegofrayo-pkg`): a branch named from the task's **Branch** field (which includes the task ID) plus a PR titled `[MLM-<n>] <task title>` with no period (the task ID uppercased without zero padding, e.g. `[MLM-9] Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu`) by default, or a commit on `main` for small tasks/hotfixes. Task and plan files ship with the code. It also commits agent setup changes directly on `main` with `ship-changes`. When a commit contains only `.md` files (leftover docs after QA PASS, agent setup, backlog tasks), it commits with `--no-verify` to skip the pre-commit hook; any non-`.md` file means the hooks run. It hands back the PR link or the commit hash.
- `qa` → reviews that PR/branch or commit against the task spec and plan, writes the "QA review" section (in the plan, or in the task file when there's no plan), marks the task `done` on PASS and fills its **Finished** time and **Duration** (wall-clock from **Started**, including fix rounds), writes manual test cases in `docs/qa/` (left uncommitted for the developer's next ship), and reports out-of-scope findings separately for the backlog. QA fixes go on the same branch and update the PR. PRs are never merged by the agents.

**Linear (in transition)**: tasks are being migrated from `docs/tasks/` to Linear, team `MLM` (dedicated to melaminapp), project "melaminapp" (https://linear.app/diegofrayo/project/melaminapp-a932827d2492/overview). Until the migration is complete the file-based workflow above still applies. Every agent has the `linearis` skill (`.agents/skills/linearis/SKILL.md`, runs the `linearis` CLI): `project-manager` may only use Bash for `linearis`, and the coordinator only runs its read commands (a prompt-level restriction plus its `tools` list; no deny rules in `.claude/settings.json`). The task ID is the Linear identifier `MLM-<n>` (`mlm-09` → `MLM-9`), so tasks are migrated strictly in ascending ID order, with a Canceled placeholder issue for any ID without a task file. Issues are titled with just the task title (no ID prefix) and get the standard type (`Feature`/`Bug`/`Improvement`), `size:*` and `ship:*` labels; `project-manager` lists the migrated task files and their plans, and `developer` deletes them in a `.md`-only commit (`--no-verify`). The full migration format, including the label and state mapping, is in "Linear (in transition)" in `docs/specs/agents-workflow.md`. Closed PRs and merged branches keep their old names (`feat/mlm-09-…`, `[mlm-09] …`) and existing task and plan files keep their `mlm-<nn>-<slug>.md` names until migrated; only new branches and PRs use the `mlm-<n>` / `[MLM-<n>]` format.

Agents that check the app in a browser (`developer`, `qa`) use a 2048x1144 viewport. Viewports smaller than 1024x768 are unsupported: no agent tests, reports, plans or fixes layout there, and the user checks 1024x768 by hand (see "Supported viewports" in `docs/specs/editor-layout.md`).
