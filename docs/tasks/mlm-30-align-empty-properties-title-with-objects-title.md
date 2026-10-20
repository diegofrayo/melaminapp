# mlm-30: Align the empty properties title with the objects title

- **ID**: mlm-30
- **Type**: improvement
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of 9ceb461 (`docs/tasks/mlm-29-properties-column-always-visible.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (title alignment, `src/features/editor-panel/components/selection-inspector.tsx:15` with `src/features/editor-panel/components/panel-section.tsx:22`):

- The empty-state title "Ningún objeto seleccionado" sits 4px above the "Objetos" title (65px vs 69px from the top of the window). The objects header row is taller because its "Nueva categoría" button (`scene-objects-list.tsx:107`) is centered with `items-center`.
- The empty-state section also draws a bottom border at about y=97 that the objects column doesn't have next to it.
- Repro: open `/project/<uuid>` with nothing selected and compare the two titles side by side.
- Possible fix: give the header row a minimum height that matches the button, or align the titles another way.

## Problem

`PanelSection` (`src/features/editor-panel/components/panel-section.tsx:14-34`) renders its header as `flex items-center justify-between` (line 22). In the objects column, `SceneObjectsList` (`src/features/editor-panel/components/scene-objects-list.tsx:107-111`) passes `actions={<CreateCategoryButton />}`, so the header row takes the button's height and the title is vertically centered in it. In the properties column, `SelectionInspector` (`selection-inspector.tsx:15`) renders a `PanelSection` without `actions`, so its header row is only as tall as the title text, and the title ends up 4px higher.

The section also always has `border-b border-neutral-200` (line 17). The objects section is `flex-1` and fills its column, so its bottom border is at the bottom of the panel; the empty-state section is only as tall as its header, so its border shows as a line at about y=97 with nothing matching it in the objects column.

Repro: open `/project/<uuid>` with nothing selected and compare the "Ningún objeto seleccionado" and "Objetos" titles.

## Proposed approach

Give the `PanelSection` header row a minimum height equal to the height of the action buttons (e.g. a `min-h-*` class on the `Box` at `panel-section.tsx:22`), so every section header is the same height whether or not it has actions. Drop the bottom border on the empty-state section (e.g. pass a `className` that removes it from `selection-inspector.tsx:15`, or render the empty state without the border).

The developer should check that the min-height doesn't shift the titles of the other inspector sections in an unwanted way when an object is selected.

Rejected: aligning the titles with `items-start` in the header (would misalign the title with the button in the objects column).

## Acceptance criteria

- [ ] With nothing selected, the "Ningún objeto seleccionado" and "Objetos" titles are at the same vertical position (same distance from the top of the window).
- [ ] With nothing selected, there's no horizontal border line under the empty-state title in the properties column.
- [ ] With one object, several objects or a group selected, the inspector sections look as before (titles, borders and spacing), apart from any header height change needed for consistency.
- [ ] `pnpm build:ts` and `pnpm lint` pass.

## Open questions

## QA review
