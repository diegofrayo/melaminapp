# mlm-31: Narrow 3D view on small windows

- **ID**: mlm-31
- **Type**: improvement
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of 9ceb461 (`docs/tasks/mlm-29-properties-column-always-visible.md`)
- **Size**: large
- **Ship**: branch + PR
- **Branch**: fix/mlm-31-narrow-3d-view-on-small-windows
- **Plan**: `docs/plans/mlm-31-narrow-3d-view-on-small-windows.md` (to be written once the open question is answered)
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (very narrow 3D view on small windows, `src/features/editor-panel/editor-panel.tsx:18-31`):

- The panel is now always 640px, so with nothing selected the 3D view is 260px wide in a 900px window and 60px in a 700px window. Before mlm-29 it was 580px and 380px.
- Repro: resize the window to 700px wide on the editor page.
- Possible fixes: a minimum canvas width, or a collapsible properties column on narrow screens. This is a product decision.

## Problem

Since mlm-29, `EditorPanel` (`src/features/editor-panel/editor-panel.tsx:18-31`) always renders two `w-80 shrink-0` columns (properties and objects), so the panel is a fixed 640px. The editor page lays out the 3D view and the panel with `grid-cols-[1fr_auto]` (`src/features/pages/editor/editor.page.tsx:74`), so the 3D view (`min-w-0`) gets whatever is left: 260px in a 900px window, 60px in a 700px window, and nothing below 640px. Before mlm-29 the properties column was hidden with nothing selected, so the 3D view kept 320px more.

Repro: open `/project/<uuid>` with nothing selected and resize the window to 700px wide.

## Proposed approach

Pending the product decision below. Candidates:

- A minimum width for the 3D view (the page scrolls horizontally, or the panel shrinks, below it).
- Collapse the properties column (back to the pre-mlm-29 behavior, or a toggle) below a breakpoint.
- A user toggle to collapse/expand the properties column or the whole panel at any width.

Once decided, refine this task and write the plan.

## Acceptance criteria

- [ ] (To be defined once the open question is answered.) In a 700px-wide editor window, the 3D view is usable (its width meets the agreed minimum or the agreed collapse behavior applies).
- [ ] On wide windows (e.g. 1440px) the panel behaves as after mlm-29.
- [ ] `docs/specs/editor-layout.md` describes the narrow-window behavior.

## Open questions

- How should the editor behave on narrow windows: a minimum 3D view width, a properties column that collapses below a breakpoint (and at which width), a user toggle to collapse the panel/properties column, or something else?

## QA review
