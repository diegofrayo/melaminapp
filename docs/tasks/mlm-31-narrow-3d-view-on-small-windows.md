# mlm-31: Narrow 3D view on small windows

- **ID**: mlm-31
- **Type**: improvement
- **Status**: archived
- **Created**: 2026-10-19
- **Source**: QA review of 9ceb461 (`docs/tasks/mlm-29-properties-column-always-visible.md`)
- **Size**: large
- **Ship**: branch + PR
- **Branch**: fix/mlm-31-narrow-3d-view-on-small-windows
- **Plan**: none (archived before a plan was written)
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

## Archived

Archived on 2026-10-19 without implementing it. The user's decision:

> i don't need that this app is fully responsive. i just want to this app looks acceptable in viewports with (1024x768), this is the smallest viewport supported. if a viewport is smaller than this, it does not matter that this app does not look good. I already tested the app in a viewport with those sizes and looks fine for me

So the smallest supported viewport is 1024x768 (where the 3D view gets 384px next to the 640px panel), and the layout after mlm-29 is accepted as is. Narrower windows are out of scope.

## Proposed approach

Not applicable (archived). The candidates considered were:

- A minimum width for the 3D view (the page scrolls horizontally, or the panel shrinks, below it).
- Collapse the properties column (back to the pre-mlm-29 behavior, or a toggle) below a breakpoint.
- A user toggle to collapse/expand the properties column or the whole panel at any width.

## Acceptance criteria

Not applicable (archived).

## Open questions

- ~~How should the editor behave on narrow windows: a minimum 3D view width, a properties column that collapses below a breakpoint (and at which width), a user toggle to collapse the panel/properties column, or something else?~~ Resolved: no narrow-window behavior is needed. The smallest supported viewport is 1024x768, which the user tested and accepted; smaller viewports don't need to look good (see **Archived**).

## QA review
