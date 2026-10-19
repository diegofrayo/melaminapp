# mlm-14: Move the editor panel header to a top toolbar, with icon-only add buttons

- **Task**: `docs/tasks/mlm-14-editor-top-toolbar.md`
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-19
- **Branch**: feat/mlm-14-editor-top-toolbar
- **Ship**: branch + PR

## Goal

The editor page gets a full-width toolbar at the top with everything that is in the side panel's header today: app title, account controls, project name/status/save, the scene action icons and the "Añadir" buttons. The add buttons become icon-only, one per object type, each with a tooltip showing the object name. The side panel keeps only the objects list, inspectors and shortcuts, so it has more room for them.

## Context

- **Page** `src/features/pages/editor/editor.page.tsx`: `<main className="grid h-dvh grid-cols-[1fr_320px] overflow-hidden">` with the canvas `<section>` and `<EditorPanel>`. It fills the panel's slots: `accountControls={<AccountControls />}`, `projectControls={<ProjectControls projectId />}`, `toolbarActions={<SyncProjectButton onErrorMessageChange={setSyncErrorMessage} />}`, `toolbarErrorMessage`, `exportFileName` (project name) and `onNewScene` (signed-in users only: `window.location.assign("/project/new")`).
- **Panel** `src/features/editor-panel/editor-panel.tsx`: `<header>` with `Title` `content.appTitle`, `accountControls`, `projectControls`, `<EditorToolbar>` (the panel's own component), then `<ObjectLibrary />`, `<SceneObjectsList />`, `<SelectionInspector />`, `<EditorShortcuts />`. The panel is exported from `src/features/editor-panel/index.ts`.
- **Icon row** `src/features/editor-panel/components/editor-toolbar.tsx` (286 lines): undo/redo (`useCanUndo`/`useCanRedo`), `InteractionModeButtons` (`useIsBoxSelectionActive`, `useIsMovingModeActive`, `toggleBoxSelection`, `toggleMovingMode`), new scene (+ `AlertDialog`, `onNewScene` or `editorCommands.clearScene`), import (hidden file input, `editorCommands.importSceneFile`, `invalidSceneFile` error), export (`downloadTextFile` from `editor-panel/utils/download-text-file.ts`, `getExportFileName`), copy JSON (`copyToClipboard`, 2 s `CHECK` feedback), the `actions` slot, and the error line. `ToolbarButton` is a `GHOST` `SM` `Button` with `aria-label` + `title`.
- **Library** `src/features/editor-panel/components/object-library.tsx`: `getObjectDefinitions()` → `LibraryItem` → `editorCommands.addObject(type)`. Each `ObjectDefinition` (`editor-3d/objects/object-definition.types.ts`) has `label` (from its own `*.content.ts` via `getIntlayer`) and `icon: IconName`.
- **Strings** `src/features/editor-panel/editor-panel.content.ts` (key `editor-panel`): `appTitle`, `toolbar.*`, `library.title` are used only by the pieces that move; the rest (`objectsList`, `inspector`, `position`, `rotation`, `actions`, `shortcuts`) stays.
- **Page components** `src/features/pages/editor/components/`: `project-controls.tsx` (vertical `flex-col` layout: name button / `RenameInput`, status `InlineText` with the amber dot, "Guardar" `PRIMARY` button whose ref anchors `NewProjectPopover`; owns `errorMessage` state for save/rename errors and shows it below), `account-controls.tsx` (folder `Link` + sign-out `Button` with `title`, or "Iniciar sesión"), `sync-project-button.tsx` (`title`, `CLOUD_DOWNLOAD`, ping dot, reports errors via `onErrorMessageChange`).
- **Tooltip**: none in the project. `@base-ui/react` ^1.9.0 is installed and ships `@base-ui/react/tooltip` (`Tooltip.Provider`, `Root`, `Trigger` with `render`, `Portal`, `Positioner`, `Popup`, `Arrow`). Primitives in `src/components/primitive/` wrap Base UI the same way (see `dropdown/dropdown.tsx`: compound component + `*.styles.ts`). `Button` (`button/button.tsx`) uses `useRender` + `mergeProps`, so it can be passed to `Tooltip.Trigger`'s `render`.
- **Canvas sizing**: interactions use `gl.domElement.getBoundingClientRect()` (`use-drag-interaction.ts`, `use-box-selection.ts`, `use-insert-menu-trigger.ts`), so moving the canvas down by a toolbar needs no code change; R3F resizes the canvas with its container.

## Approach

1. A reusable `Tooltip` primitive (`src/components/primitive/tooltip/`), exported from `~/components/primitive`. API: a single component that wraps one trigger element and shows a text label; the trigger element is passed through Base UI's `render` so no extra wrapper element is added and the trigger keeps its own props/ref. A `Tooltip.Provider` is re-exported so a group of buttons shares the open delay (moving between adjacent buttons shows the next tooltip instantly).

   ```ts
   type TooltipProps = {
   	children: React.ReactElement; // the trigger, e.g. a <Button>
   	content: string;
   	side?: "top" | "bottom" | "left" | "right"; // default "bottom"
   };
   ```

2. A new feature `src/features/editor-toolbar/` (DOM only, never touches Three.js, imports the editor only from `~/features/editor-3d`):
   - `editor-toolbar.tsx`: `EditorToolbar`, the bar layout. Props are the slots the panel has today, renamed for the toolbar, plus a separate slot for the projects link because it no longer sits next to sign out: `projectControls`, `projectsLink`, `accountControls` (sign out / "Iniciar sesión"), `actions` (extra scene actions after copy JSON), `errorMessage`, `exportFileName`, `onNewScene`.
   - `components/scene-actions.tsx`: the icon row moved from the panel's `editor-toolbar.tsx` (undo/redo, interaction modes, new/import/export/copy, dialog, file input, import error), with `ToolbarButton` using `Tooltip` instead of `title`.
   - `components/add-object-buttons.tsx`: one icon-only `GHOST` `SM` `Button` per `getObjectDefinitions()` entry, `aria-label={definition.label}`, wrapped in `Tooltip content={definition.label}`, click → `editorCommands.addObject(type)`.
   - `components/toolbar-button.tsx` (shared by the two above) and `components/toolbar-separator.tsx` (the `mx-1 h-5 w-px bg-neutral-200` span), if the split keeps files under the 300-line limit.
   - `utils/download-text-file.ts` moved from `editor-panel/utils/`.
   - `editor-toolbar.content.ts` (key `editor-toolbar`) with `appTitle` and the `toolbar.*` keys moved from `editor-panel.content.ts`; `library.title` ("Añadir") is used as the `aria-label` of the add-buttons group.
   - `index.ts`: `export { default as EditorToolbar } from "./editor-toolbar";`.
3. The page becomes a two-row layout: `<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">` with `<EditorToolbar>` in the first row and the existing two-column grid (`min-h-0`) in the second. The page fills the toolbar's slots instead of the panel's.
4. The panel drops its header, `ObjectLibrary`, `EditorToolbar` and all props; `EditorPanel` takes no props.
5. `ProjectControls` gets a horizontal layout (name + status stacked in a compact block, "Guardar" beside it) and lifts its save/rename error to the page through `onErrorMessageChange` (same pattern as `SyncProjectButton`), so the toolbar shows all errors in one place. `AccountControls` is split: the folder link moves to a new `ProjectsLink` component (`pages/editor/components/projects-link.tsx`, renders nothing unless signed in) and `AccountControls` keeps sign out / "Iniciar sesión", the sign-in modal and the session loading. `AccountControls`, `ProjectsLink` and `SyncProjectButton` replace `title` with `Tooltip`.

Layout (user's decision; `|` is a thin separator, `...` is the flexible spacer):

```
[Melamina 3D] | [Closet externo / status…] [Guardar] | [projects] | [new][import][export][copy][sync] | [undo][redo] | [box][move] | [add ×5]      ...      [sign out | Iniciar sesión]
[red error row, only while there is an error]
```

The row never wraps; it scrolls horizontally when the window is too narrow, and the project name block truncates first. Separators next to a slot that renders nothing (e.g. projects link when signed out) should not produce two adjacent separators.

Rejected:
- Keep the toolbar in `editor-panel/`: the panel feature would own two unrelated layout areas.
- Overlay the toolbar on the 3D view: the user asked for the top of the app; account and project controls aren't 3D-view controls.
- Native `title` for the add buttons: user asked for tooltips; `title` doesn't show on focus and has a long delay.
- A wrapper `<span>` around the trigger for the tooltip: breaks `disabled` button hover and adds a non-interactive focusable layer; Base UI's `render` avoids it.

## Out of scope

- Any change to the objects list, inspectors, shortcuts list or the 3D view.
- The home page (`/`), which has no editor toolbar.
- New actions, keyboard shortcuts or changing existing labels/texts (only the "Añadir" buttons change presentation).
- A responsive/mobile design beyond horizontal scrolling of the toolbar.
- Tooltips elsewhere in the app (panel buttons keep their `title`).

## Open questions

None. All five were resolved by the user on 2026-10-19 (see the task file): the toolbar order above is the user's; the proposed defaults for the sync status, tooltips, narrow screens and the error row were accepted. The user also asked for a `CLAUDE.md` Architecture line about `src/features/editor-toolbar/` (T5).

## Tasks

### T1: Tooltip primitive

- **Status**: done
- **Notes**: `Tooltip` (`content`, `side`, default `bottom`) renders `Tooltip.Trigger render={children}`, so the trigger element itself is the trigger (no wrapper); `Tooltip.Provider` uses a 300 ms delay. This adds a new primitive to `src/components/primitive/` (vendored from `@diegofrayo-pkg`): it must be upstreamed there or it will be lost on the next sync. Browsers don't fire mouse events on `disabled` buttons, so a disabled undo/redo may not show its tooltip on hover; qa should check it in the browser.
- **Files**: `src/components/primitive/tooltip/tooltip.tsx` (create), `src/components/primitive/tooltip/tooltip.styles.ts` (create), `src/components/primitive/tooltip/index.ts` (create), `src/components/primitive/index.ts` (edit)
- **Depends on**: none
- **Steps**:
  1. Implement `Tooltip` with the props in Approach step 1, on `@base-ui/react/tooltip`: `Root` → `Trigger render={children}` → `Portal` → `Positioner` (`side`, default `"bottom"`, `sideOffset` ~6, `z-50`) → `Popup` (small dark label: e.g. `rounded bg-neutral-900 px-2 py-1 text-xs text-white`, fade/scale using `data-starting-style`/`data-ending-style` like `Dropdown.Popup`).
  2. Attach `Tooltip.Provider` (Base UI's provider, short `delay`) as a static member, like the `Dropdown.*` members.
  3. Follow the `dropdown/` file conventions (`"use client"`, `// --- PROPS & TYPES ---` sections, `dr-tooltip` class names, styles in `tooltip.styles.ts`) and export it from `primitive/index.ts`.
- **Acceptance criteria**:
  - [ ] `import { Tooltip } from "~/components/primitive"` works; `<Tooltip content="x"><Button …/></Tooltip>` renders the button itself as the trigger (no extra wrapper element in the DOM).
  - [ ] The tooltip shows on hover and on keyboard focus, hides on leave/blur/Escape, and is rendered in a portal above the canvas.
  - [ ] Type-check and lint pass.

### T2: Editor toolbar feature

- **Status**: done
- **Notes**: groups exported from `components/scene-actions.tsx` as `FileActions`, `HistoryButtons`, `InteractionModeButtons`; the import error is lifted to `EditorToolbar` via `FileActions`' `onImportErrorChange`. Separator added as `components/toolbar-separator.tsx` (`aria-hidden`). Doubled separators are avoided with CSS: the `projectControls` and `projectsLink` slots are wrapped in `peer/...` boxes with `empty:hidden`, and the separator after each uses `peer-empty/...:hidden`. `download-text-file.ts` was moved with `git mv` (not copied), so the old panel copy is gone already. The add-buttons group label key is `addObjects` (no `library.title` in the new dictionary). After adding the dictionary, run `pnpm exec intlayer build` (or the dev server) so `useIntlayer("editor-toolbar")` type-checks.
- **Files**: `src/features/editor-toolbar/editor-toolbar.tsx` (create), `src/features/editor-toolbar/editor-toolbar.content.ts` (create), `src/features/editor-toolbar/index.ts` (create), `src/features/editor-toolbar/components/scene-actions.tsx` (create, ported from `src/features/editor-panel/components/editor-toolbar.tsx`), `src/features/editor-toolbar/components/add-object-buttons.tsx` (create), `src/features/editor-toolbar/components/toolbar-button.tsx` (create), `src/features/editor-toolbar/utils/download-text-file.ts` (create, copied from `src/features/editor-panel/utils/download-text-file.ts`)
- **Depends on**: T1
- **Steps**:
  1. Create `editor-toolbar.content.ts` (key `editor-toolbar`) with `appTitle`, `toolbar.*` (same Spanish texts as today) and `addObjects` ("Añadir", group label).
  2. Port the icon row into `scene-actions.tsx` (the old panel file is deleted in T3): same behavior; reads strings from `editor-toolbar`; `ToolbarButton` moves to `toolbar-button.tsx` and wraps its `Button` in `Tooltip content={label}` instead of `title` (keeps `aria-label`, `aria-pressed`, disabled). Keep the `// NOTE:` comments.
  3. `add-object-buttons.tsx`: `role="group"` + `aria-label` "Añadir"; one `ToolbarButton` per `getObjectDefinitions()` entry with `icon={definition.icon}`, `label={definition.label}`, click → `editorCommands.addObject(definition.type)`.
  4. `editor-toolbar.tsx`: `EditorToolbar` with props `projectControls?`, `projectsLink?`, `accountControls?`, `actions?`, `errorMessage?`, `exportFileName?`, `onNewScene?` (all `React.ReactNode`/`string`/`() => void` as today). Renders `<header>` with a single non-wrapping row (`flex items-center gap-2 overflow-x-auto border-b border-neutral-200 bg-white px-3 h-12`), in this order: `Title as="h1"` app title, separator, `projectControls`, separator, `projectsLink`, separator, file actions (new, import, export, copy JSON) + `actions` (sync), separator, undo/redo, separator, modes, separator, `AddObjectButtons`, a flexible spacer (`flex-1`), `accountControls`; wrapped in `Tooltip.Provider`. Avoid doubled separators when a slot renders nothing (e.g. put the separator inside the slot's own wrapper or let the slot component render its trailing separator). Below the row, a full-width red `Paragraph` row (`text-xs text-red-600 px-3 py-1`) shown only when the import error or `errorMessage` is non-empty (import error first, as today).
  5. `scene-actions.tsx` must expose the groups separately (e.g. `HistoryButtons`, `InteractionModeButtons`, `FileActions`) so the toolbar can place them; the import error state is lifted to `EditorToolbar` (or reported via a callback) so the error row can render it.
  6. Keep every file under 300 lines / 150 per function, explicit return types, object params.
- **Acceptance criteria**:
  - [ ] `import { EditorToolbar } from "~/features/editor-toolbar"` exports the component; it imports the editor only from `~/features/editor-3d` (no `store/` imports).
  - [ ] The toolbar renders its groups in the order: title, project controls, projects link, new/import/export/copy JSON/sync, undo/redo, box selection/moving mode, add buttons, then account controls at the far right.
  - [ ] The add buttons show only the type icon, have `aria-label` = object name, show the object name in a tooltip, and add the object on click.
  - [ ] All toolbar strings come from `editor-toolbar.content.ts` or the object definitions' `label`.
  - [ ] Type-check and lint pass. (The panel still renders its old header until T3, which deletes the old copies.)

### T3: Mount the toolbar on the editor page and strip the panel

- **Status**: done
- **Notes**: as planned. Until T4, `ProjectControls` still has its vertical layout and its own error line, and the projects link is still inside `AccountControls` (far right), so the toolbar row looks unfinished for signed-in users. `pnpm script:detect-dead-code` only reports the new `editor-toolbar.content.ts` as an unused file, the same as every other Intlayer `*.content.ts` already in the list (diffed against `main`). QA round 1 fix: the second row's div also gets `grid-rows-[minmax(0,1fr)]`, so its single row shrinks to the space left under the toolbar (the error row or a shorter window no longer clips the canvas and the panel).
- **Files**: `src/features/pages/editor/editor.page.tsx` (edit), `src/features/editor-panel/editor-panel.tsx` (edit), `src/features/editor-panel/editor-panel.content.ts` (edit), `src/features/editor-panel/components/object-library.tsx` (delete), `src/features/editor-panel/components/editor-toolbar.tsx` (delete), `src/features/editor-panel/utils/download-text-file.ts` (delete)
- **Depends on**: T2
- **Steps**:
  1. Page: `<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">`; first row `<EditorToolbar>` with `accountControls`, `projectControls` (the projects link stays inside `AccountControls` until T4 splits it), `actions={<SyncProjectButton …/>}`, `errorMessage`, `exportFileName`, `onNewScene` (signed-in only), i.e. the same values the panel gets today; second row a `<div className="grid min-h-0 grid-cols-[1fr_320px]">` with the canvas section and `<EditorPanel />`.
  2. Panel: remove the `<header>`, `ObjectLibrary`, `EditorToolbar`, the `Title`/`Box` imports that become unused and all props (`EditorPanelProps` goes away).
  3. Remove `appTitle`, `toolbar` and `library` from `editor-panel.content.ts`.
  4. Run `pnpm script:detect-dead-code` and fix anything this change leaves unused.
- **Acceptance criteria**:
  - [ ] The toolbar spans the full width above the 3D view and the panel; no page scroll; the 3D view resizes with the window.
  - [ ] The panel starts with "Objetos"; objects list, inspectors and "Teclado y ratón" work as before.
  - [ ] Box selection, dragging, resize handles and the right-click menu hit the right objects.
  - [ ] Type-check, lint, build and knip pass.

### T4: Horizontal project and account controls, tooltips, single error row

- **Status**: done
- **Notes**: The page keeps one error `{ message, source }` (`getNextPageError` in `editor.page.tsx`): a non-empty message from `ProjectControls` or `SyncProjectButton` replaces it, and an empty one (success) only clears it when it came from the same control, so a successful autosave doesn't hide a sync error. Besides the planned tooltips, the project name's "Doble clic para renombrar" `title` also became a `Tooltip`, so no toolbar control keeps a native `title`. The status line's tooltip triggers on a non-focusable `span`, so it shows on hover only. `Link` (next/link) forwards ref/props, so `ProjectsLink` passes it straight to `Tooltip`. Step 5 (running the editor signed in and out in a browser) was not done: no browser was available in this session, so qa should check every control there, especially Ctrl/⌘ + S and the name popover anchoring (the save button's ref now goes through `Tooltip.Trigger`'s `render`).
- **Files**: `src/features/pages/editor/components/project-controls.tsx` (edit), `src/features/pages/editor/components/account-controls.tsx` (edit), `src/features/pages/editor/components/projects-link.tsx` (create), `src/features/pages/editor/components/sync-project-button.tsx` (edit), `src/features/pages/editor/editor.page.tsx` (edit)
- **Depends on**: T3
- **Steps**:
  1. `ProjectControls`: lay out as a row: a compact block (`min-w-0 max-w-64`) with the name button (truncated) and, for signed-in users, the status line on one line (`truncate`, amber dot kept) wrapped in `Tooltip content={statusLabel}` so the full message is readable; "Guardar" beside it, with `Tooltip content={content.saveTitle}` instead of `title`. `NewProjectPopover` stays anchored to the save button (opens below it).
  2. `ProjectControls`: replace the internal error line with an `onErrorMessageChange: (message: string) => void` prop (empty string on success, like `SyncProjectButton`); the page combines the save and sync errors (e.g. two states, showing the latest non-empty one) into the toolbar's `errorMessage`.
  3. Split `AccountControls`: move the folder `Link` to a new `ProjectsLink` component (`projects-link.tsx`, reads `useSessionStore`, renders nothing unless signed in, reuses the `account-controls` content key's `projects` string). `AccountControls` keeps sign out / "Iniciar sesión", `SignInModal` and the `loadCurrentUser` effect. The page passes `projectsLink={<ProjectsLink />}` and `accountControls={<AccountControls />}` to `EditorToolbar`.
  4. `AccountControls`, `ProjectsLink` and `SyncProjectButton`: replace `title` with `Tooltip` (keep `aria-label`). For the folder `Link`, check it forwards ref/props through `Tooltip.Trigger`'s `render`; if not, wrap the trigger as Base UI documents for non-button elements.
  5. Run the editor signed in and signed out and check every control.
- **Acceptance criteria**:
  - [x] Project name, status and "Guardar" fit on the toolbar row; long names and the "no sincronizado" status are truncated with an ellipsis and the status shows in full in a tooltip.
  - [ ] Double-click rename, Ctrl/⌘+S, the first-save name popover, cloud autosave, sync dialog and ping dot work as before.
  - [x] A failed save/rename and a failed sync each show their message in the red row under the toolbar; a later success clears it.
  - [x] Every icon-only button in the toolbar shows its label in a tooltip on hover and focus; none keeps a native `title`.
  - [x] Signed-in users see the projects link right after "Guardar" and sign out at the far right; signed-out users see "Iniciar sesión" at the far right and no status, "Guardar" or projects link, with no doubled separators.
  - [x] Type-check, lint and build pass.

### T5: Documentation

- **Status**: done
- **Notes**: Also fixed the stale `editor-panel/components/editor-toolbar.tsx` reference in `docs/specs/editor-interactions.md` (moving mode toggle now lives in `editor-toolbar/components/scene-actions.tsx`).
- **Files**: `docs/specs/editor-layout.md` (create), `CLAUDE.md` (edit, Architecture section only)
- **Depends on**: T4
- **Steps**:
  1. Describe the editor page layout: top toolbar (groups and order, what each control does, the page slots of `EditorToolbar`, error row, tooltips, horizontal scrolling on narrow windows) and the side panel contents.
  2. Mention the `Tooltip` primitive and when to use it (icon-only buttons).
  3. In `CLAUDE.md`'s Architecture section, add an "Editor toolbar (`src/features/editor-toolbar/`)" entry next to "Editor panel": the DOM top bar of the editor page (app title, page slots for project/account controls, scene actions, icon-only add buttons with tooltips, error row); like the panel, it never touches Three.js and talks to the editor only through `~/features/editor-3d`. Update the "Editor panel" entry so it no longer lists the object library and toolbar.
- **Acceptance criteria**:
  - [x] `docs/specs/editor-layout.md` exists and matches the shipped behavior.
  - [x] `CLAUDE.md`'s Architecture section describes `src/features/editor-toolbar/`, and its "Editor panel" entry matches the panel's new contents.

## QA review

### Round 1: 2026-10-19: FAIL
- Checks: build:ts ✅, lint ✅, build ✅ (knip: only the new `editor-toolbar.content.ts` in "unused files", same as every other `*.content.ts`)
- Criteria: T1 ✅ (code) / 🖐 hover, focus, Escape · T2 ✅ · T3 ❌ (vertical resizing, see issue 1) / 🖐 drag, box selection, context menu · T4 ✅ (code: ref merged through `Tooltip.Trigger`, Ctrl/⌘+S clicks the same button, popover anchor unchanged, peer-empty separators, error source logic) / 🖐 popover position, tooltips on disabled buttons, signed-in/out rendering · T5 ✅
- Issues:
  1. **[major]** `src/features/pages/editor/editor.page.tsx:73` (`<div className="grid min-h-0 grid-cols-[1fr_320px]">`): the second row's grid has no row template, so its single implicit row is `auto` and its minimum is the canvas's current pixel height (R3F sets the `<canvas>` size in px) and the content of the section. The row never shrinks: when the red error row appears (+~25 px) the 3D view and the panel keep their height and are pushed below the window (bottom 25 px of the canvas, incl. part of the bottom-right viewcube area, and the end of the panel are clipped by `main`'s `overflow-hidden` and can't be scrolled to); making the window shorter clips them the same way. Reproduced in headless Chrome with the same box structure (window 600 px → error row shown: canvas top 73, height stays 552, bottom at 625; window 500 px: height stays 552). Expected: canvas and panel fill exactly the space under the toolbar (task criterion "the 3D view and panel fill the remaining height" and T3 "the 3D view resizes with the window"). Fix suggestion: `grid-rows-[minmax(0,1fr)]` on that div (verified in the same harness: 527 px with the error row, 427 px at 500 px). The window-height part also exists on `main` (old `grid h-dvh grid-cols-[1fr_320px]` has the same implicit row), but the error-row case is new, and this task's criteria require it.
- Out of scope (sent to backlog): new `Tooltip` primitive lives in the vendored `src/components/primitive/` (must be upstreamed to `@diegofrayo-pkg`); disabled buttons may lose their hover hint (was a native `title`, browser-dependent).

### Round 2: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors, 10 pre-existing warnings), build ✅ (the built CSS contains `grid-rows-[minmax(0,1fr)]{grid-template-rows:minmax(0,1fr)}`)
- Criteria: T1 ✅ / 🖐 hover, focus, Escape · T2 ✅ · T3 ✅ (round 1 issue 1 fixed in c3a8f19) / 🖐 drag, box selection, context menu · T4 ✅ / 🖐 popover position, tooltips on disabled buttons, signed-in/out rendering · T5 ✅
- Round 1 issue 1 verified: `src/features/pages/editor/editor.page.tsx:74` now has `grid-rows-[minmax(0,1fr)]`. Headless Chrome harness with the same box structure and a px-sized canvas (as R3F sets it): without the fix the canvas keeps 552 px and ends 87–112 px below the viewport (with/without error row, shorter window); with the fix its bottom equals `innerHeight` in all four cases (no error/error row × 600/500 px windows), and the panel `aside` shrinks the same way (scrolls via its `overflow-y-auto`). The fix commit touches one class in `src/`, plus docs; no other behavior changed.
- Issues: none.
- Out of scope (sent to backlog): none new.
