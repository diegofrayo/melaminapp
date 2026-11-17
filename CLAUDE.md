# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Melaminapp is a browser-based 3D editor for designing melamine furniture (a simpler SketchUp for personal projects). Next.js 16 + React 19, Three.js via React Three Fiber + drei, Zustand, Tailwind 4 + Base UI, Intlayer (Spanish only, no locale prefix in URLs), Supabase for auth and cloud projects. Package manager is pnpm. `docs/specs/initial-implementation.md` has the original design rationale and roadmap; known bugs and pending work are tracked as issues in Linear (team `MLM`, project "Melaminapp"; see the Agents section).

The app is desktop-only and not meant to be responsive: the smallest supported viewport is 1024x768, and layout issues below it are out of scope (see "Supported viewports" in `docs/specs/editor-layout.md`). The exceptions are the viewer and the projects list, which must work on phones at 440px wide. Below 1024px the editor route shows a "not supported" message with the account controls instead of the editor, and the admin's templates pages (`/templates`) show their own "not supported" message (the home page hides their link).

## Commands

- `pnpm dev`: dev server through `portless` (served at `melaminapp.local`). Without portless: `pnpm exec next dev`.
- `pnpm build:ts`: type-check (uses TypeScript 7 from the `typescript-7` alias package, `tsc --noEmit`).
- `pnpm lint`: ESLint. `pnpm format`: Prettier on `src/`.
- `pnpm build`: production build.
- `pnpm script:detect-dead-code`: knip.

There is no test suite yet. The Husky pre-commit hook runs `build:ts`, then lint-staged (Prettier + ESLint on staged `src/**/*.{ts,tsx}`), then `build`, so all three must pass for a commit to go through. Commits where every staged file is a `.md` file skip the hook with `git commit --no-verify`.

Required env vars (validated in `src/constants/index.ts`): `BACKEND_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `WEBSITE_URL`. Optional: `ADMIN_EMAIL` (server-only; the only user who can manage the templates on `/templates`; without it nobody can).

## Lint rules that shape the code

ESLint is strict (`eslint.config.mts`): kebab-case filenames everywhere under `src/` (middle extensions like `.definition.ts` are allowed), explicit function return types, `import type` for types, max 3 params per function (use an object param), max 300 lines per file and 150 per function, no negated conditions / `else` after `return`. Path aliases: `~/*` → `src/*`, `@diegofrayo-pkg/*` → `src/lib/@diegofrayo-pkg/*` (a vendored copy of the author's shared utilities package).

`src/components/primitive/` is also copied from that package, but it can be changed freely when a task needs it (new or extended primitives, new icons in `icon/icon-catalog/library-icons.ts`); the user keeps it in sync with the shared repo. `src/lib/@diegofrayo-pkg/` stays untouched.

## Architecture

### Editor (`src/features/editor-3d/`)

- **The scene is plain data**: `SceneObject`s and `SceneGroup`s (types in `objects/scene-object.types.ts`), all sizes and positions in **millimeters**, rotations in 90° steps. The UI displays centimeters (`core/units.ts`).
- **`core/`** is pure TypeScript (no React/Three): box math, rotation/axis mapping, snapping, placement.
- **`store/`** holds Zustand stores (`editor-store` = scene + selection, `history-store` = undo/redo, `interaction-store`, clipboard). History snapshots the immutable `objects`/`groups` arrays; every scene mutation must call `recordChange()` first (optionally with a `coalesceKey` to merge rapid edits), or wrap multi-step changes like drags in `beginTransaction()`/`endTransaction()`.
- **`api/` is the only way to read or change the scene.** `editorCommands`, `editorQueries` and the hooks in `api/hooks.ts` are the public API; nothing outside `api/` (including the editor panel and pages) should touch the stores directly. Code outside the feature imports from `~/features/editor-3d` (its `index.ts`).
- **`objects/` is the plugin point.** Each object type (`wood-sheet`, `grooved-board`, `telescopic-rail`, `shape`, `measuring-tape`, `text`, `guide-line`) is a self-contained folder with `*.definition.ts` implementing `ObjectDefinition` (`objects/object-definition.types.ts`: defaults, optional `defaultRotation`, `getSize`/`setSize`, resizable axes, 3D `Component` rendered at the origin, `Inspector`, optional `MultipleInspector`), plus its types, constants and `*.content.ts`. Box-like types (`telescopic-rail`, `shape`) have no component of their own: they reuse the wood sheet's `Component`. `shape` also reuses its inspectors and differs only in defaults and `resizableAxes`; `telescopic-rail` has its own inspectors, with the width chosen from a fixed list (`docs/specs/telescopic-rail.md`). `grooved-board` also reuses that plain component, with its own inspectors and a fixed 3 mm thickness (`docs/specs/grooved-board.md`). A new type is added by creating the folder, adding it to the `SceneObject` union and registering it in `objects/registry.ts`. `objects/scene-file.ts` parses/validates imported scene JSON.
- **`actions/`**: the viewer actions of wood sheets and groups ("Abrir puerta", "Abrir cajón"): types, parsing and the motion math; the panel configures them and only the viewer runs them (`docs/specs/object-actions.md`).
- **`presets/`**: the "Plantillas" library: the templates stored in the database (`melaminapp.templates`), loaded by the toolbar's modal and handed to `editorCommands.setPresets`, inserted through the placement mode (`docs/specs/presets.md`). The admin edits them on `/templates` (`docs/specs/templates-admin.md`).
- **`interactions/`**: direct manipulation in the 3D view (move, resize handles, box selection, snapping guides), built on the generic `use-drag-interaction.ts`.
- **`scene/`**: the R3F canvas, environment, per-object nodes, selection box/dimension labels, zoom.
- **`shortcuts/`**: keyboard shortcuts and their displayed list.

### Editor panel (`src/features/editor-panel/`)

DOM side panel on the right of the editor page, a row of two 320px columns: the properties column (inspectors), always shown (an empty state titled "Ningún objeto seleccionado" when nothing is selected), then the objects column (objects list with drag-to-reorder) at the right edge; the panel is 640px and the 3D view takes the rest. It never touches Three.js; it talks to the editor only through `editorCommands`/queries/hooks.

### Editor toolbar (`src/features/editor-toolbar/`)

DOM top bar of the editor page, above the 3D view and the panel: app title, slots filled by the page (project controls, projects link, account controls, extra actions like sync, error message, export file name, `onNewScene`), the scene actions (new/import/export/copy JSON, undo/redo, box selection/moving mode), icon-only add buttons per object type, a button that opens the presets library, a keyboard button that opens the keyboard and mouse shortcuts in a modal, and a red error row below it. Icon-only buttons use the `Tooltip` primitive instead of `title`. Like the panel, it never touches Three.js and talks to the editor only through `~/features/editor-3d`. Layout details: `docs/specs/editor-layout.md`.

### Pages and routes

- `src/app/` routes are thin: they call a server loader and render a page component from `src/features/pages/<page>/` (`*.loader.server.ts`, `*.page.tsx`, page-specific components, hooks and stores).
- `/` lists the signed-in user's projects; anonymous users are redirected to `/project/<new uuid>`. `/project/[projectId]` is the editor; the page is keyed by `projectId` so its state resets between projects. `/viewer/[projectId]` is a public read-only view of the scene saved in the cloud, for anyone with the URL (`docs/specs/scene-viewer.md`). `/templates` and `/templates/[templateId]` are the admin's list and editor of the templates (404 for anyone else; `docs/specs/templates-admin.md`).
- The editor page autosaves a local draft after every change (`use-scene-autosave`) and, for signed-in users with an existing cloud project, saves to Supabase every 5 minutes while there are unsaved changes (`use-cloud-autosave`).

### Data access

- **Client side**: everything goes through the `dataClient` facade in `src/features/data-client/` (see the `data-layer` skill). Repositories are defined as interfaces in `common/types.ts` (`auth`, `cloudProjects`, `sceneDrafts`, `templates`). Scene drafts live in local storage (signed-in users get one per project id; anonymous users share a single draft keyed by `null`); auth, cloud projects and templates always go through the app's Next.js API routes via the `next-api` client.
- **Server side**: Next.js only keeps session management (`/api/auth/*`, `createSupabaseServerClient()` with the cookie-based session; auth is Supabase magic links). The project logic lives in the `backend` repo (`src/projects/melaminapp/`). `/api/projects/*` is a catch-all proxy (`src/app/api/projects/[[...path]]/route.ts`), and it and the page loaders call the backend through `callBackend` (`src/features/server/backend.client.ts`) with the user's token (`getAccessToken`). See "Backend" in `docs/specs/project-sync.md`.
- **Supabase**: templates live in `melaminapp.templates`, with the scene in a `jsonb` column (only the backend's service role reaches it). Projects live in the `melaminapp.projects` table (RLS, per-user, no deletes — projects are archived). Each project's scene is a JSON file in the `dfrz-private` storage bucket at `melaminapp/projects/<user_id>/<project-name>-<project-id>.json`. The backend owns this data and its migrations (`backend/supabase/migrations/`).

### i18n

User-facing text lives in Intlayer `*.content.ts` files next to the code that uses it, not inline in components.

## Project skills

Skills in this setup encode the author's conventions and should be applied when relevant: `react-guidelines` (any `.tsx`), `typescript-guidelines` (file naming, object params/returns), `data-layer` (anything in `src/features/data-client/`).

## Agents

Sessions start as the `developer` agent (`.claude/settings.json`, defined in `.claude/agents/developer.md`), the only agent. It talks to the user directly, records every task in Linear, implements it, writes the docs and ships it. The full workflow, issue format, labels and states are in `docs/specs/workflow/agents-workflow.md`; the previous four-agent setup (coordinator, project-manager, developer, qa) is archived in `docs/specs/workflow/legacy-workflow/` and no longer applies.

- **Flow**: the user asks → the agent asks its questions → the user answers → the agent creates the Linear issue (or updates a matching backlog issue) and shows its link → the user reviews it in Linear and replies with an approval message → only then the agent codes. Questions and agent setup changes need no issue.
- **Issues**: team `MLM`, project "Melaminapp", titled with just the task title, with a type label (`Feature`/`Bug`/`Improvement`), `size:small`/`size:large` and `ship:main`/`ship:branch`. The description starts with a metadata block (**Source**, **Branch**, **Started**, **Finished**, **Duration**) followed by request, problem, approach, acceptance criteria, subtasks (large tasks: a checklist in the description, no plan documents or sub-issues), decisions, open questions and, once the user reports any, bugs found in testing. Linear assigns the identifier `MLM-<n>`, which is the task ID. Before editing a description, read it and write it back with only that change.
- **States**: created as Todo; the agent moves it to In Progress and stamps **Started** (once) when it starts coding; it stays In Progress while the user tests; only the user moves it to Done. Blocked → Backlog, dropped → Canceled, duplicates → Duplicate (with a duplicate-of relation). Unrelated problems the agent notices become backlog issues (Todo, **Source** pointing to the current issue `MLM-<n>`, plus a related relation to it), not implemented until the user asks.
- **Testing**: the agent runs `pnpm build:ts`, `pnpm lint` and `pnpm build` but never tests in a browser. For every task it writes how to test it manually in `docs/qa/` and in an issue comment. Bugs the user finds are listed in the issue description and fixed on the same branch/PR (or a new commit on `main` for `ship:main` tasks). **Finished** is the end of the latest coding round and **Duration** the total coding time across rounds (details in the workflow doc).
- **Shipping**: only through the `ship-changes` skill (global, from `@diegofrayo-pkg`). Small tasks (`ship:main`) are a commit on `main`; large ones a branch `<type>/mlm-<n>-<task-name-in-kebab-case>`, lowercase (e.g. `feat/mlm-9-group-ungroup-in-context-menu`), plus a PR titled `[MLM-<n>] <issue title>` with no period. The commit or PR is linked in the issue (comment or attachment). Markdown-only commits use `--no-verify`. PRs are never merged by the agent. Closed PRs and merged branches keep their old names (`feat/mlm-09-…`, `[mlm-09] …`).

**Linear**: team `MLM` (dedicated to melaminapp), project "Melaminapp" (https://linear.app/diegofrayo/project/melaminapp-a932827d2492/overview), through the `linearis` skill (`.claude/skills/linearis/SKILL.md`, runs the `linearis` CLI). Team `MLM` only has the states Backlog, Todo, In Progress, Done, Canceled and Duplicate.

Viewports smaller than 1024x768 are unsupported: the agent doesn't plan, fix or write test cases for layout there, and the user checks 1024x768 by hand (see "Supported viewports" in `docs/specs/editor-layout.md`).
