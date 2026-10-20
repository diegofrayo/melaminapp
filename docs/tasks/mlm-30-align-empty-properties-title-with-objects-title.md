# mlm-30: Align the empty properties title with the objects title

- **ID**: mlm-30
- **Type**: improvement
- **Status**: in-review
- **Created**: 2026-10-19
- **Source**: QA review of 9ceb461 (`docs/tasks/mlm-29-properties-column-always-visible.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: 2026-10-19 22:11
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (title alignment, `src/features/editor-panel/components/selection-inspector.tsx:15` with `src/features/editor-panel/components/panel-section.tsx:22`):

- The empty-state title "Ningún objeto seleccionado" sits 4px above the "Objetos" title (65px vs 69px from the top of the window). The objects header row is taller because its "Nueva categoría" button (`scene-objects-list.tsx:107`) is centered with `items-center`.
- The empty-state section also draws a bottom border at about y=97 that the objects column doesn't have next to it.
- Repro: open `/project/<uuid>` with nothing selected and compare the two titles side by side.
- Possible fix: give the header row a minimum height that matches the button, or align the titles another way.

## Problem

`PanelSection` (`src/features/editor-panel/components/panel-section.tsx:14-34`) renders its header as `flex items-center justify-between` (line 22). In the objects column, `SceneObjectsList` (`src/features/editor-panel/components/scene-objects-list.tsx:107-111`) passes `actions={<CreateCategoryButton />}`, so the header row takes the button's height and the title is vertically centered in it. The button (`create-category-button.tsx:54-59`) is `size="SM"` (`h-8`, 32px, from `button.styles.ts:26`) with `-my-1`, so it takes 24px of layout height, while the `text-xs` title is 16px tall. In the properties column, `SelectionInspector` (`selection-inspector.tsx:15`) renders a `PanelSection` without `actions`, so its header row is only 16px tall, and the title ends up 4px higher. The same happens with the first inspector section ("Propiedades") when something is selected, since `ObjectInspector` and `ObjectsInspector` never pass `actions` either.

The section also always has `border-b border-neutral-200` (line 17). The objects section is `flex-1` and fills its column, so its bottom border is at the bottom of the panel; the empty-state section is only as tall as its header, so its border shows as a line at about y=97 with nothing matching it in the objects column.

Repro: open `/project/<uuid>` with nothing selected and compare the "Ningún objeto seleccionado" and "Objetos" titles.

## Proposed approach

1. `src/features/editor-panel/components/panel-section.tsx` (edit): add `min-h-6` (24px, the layout height of the `SM` button with `-my-1`) to the header `Box` at line 22, so every section header is 24px tall whether or not it has actions. This applies to all sections on purpose: it also aligns the first inspector section's title with "Objetos" when something is selected. The cost is 8px more height per inspector section header (title 4px lower, section body 8px lower), which acceptance criterion 3 allows.
2. `src/features/editor-panel/components/selection-inspector.tsx` (edit): pass `className="border-b-0"` to the empty-state `PanelSection` at line 15. `cn` (`@diegofrayo-pkg/cn`, backed by `cnfast`, a `tailwind-merge` equivalent) resolves the conflict with the section's `border-b`, so the border is removed.
3. `docs/specs/editor-layout.md` (edit): in the "Side panel" section (properties item, line 57), say that section headers have a minimum height matching the header buttons so the titles of both columns line up, and that the empty state has no bottom border.

Rejected: aligning the titles with `items-start` in the header (would misalign the title with the button in the objects column). Rejected: a min-height only on the empty-state header (the "Propiedades" title would stay 4px off when something is selected).

## Acceptance criteria

- [x] With nothing selected, the "Ningún objeto seleccionado" and "Objetos" titles are at the same vertical position (same distance from the top of the window).
- [x] With nothing selected, there's no horizontal border line under the empty-state title in the properties column.
- [x] With one object selected, and with several objects or a group selected, the first inspector section title ("Propiedades") is at the same vertical position as "Objetos".
- [x] With one object, several objects or a group selected, the inspector sections look as before (titles, borders and spacing), apart from the 8px taller section headers.
- [x] At 1024x768, the smallest supported viewport, the titles line up as above, the properties column scrolls on its own when an object's inspector is taller than the window, and nothing in the panel is clipped or overlapping.
- [x] `docs/specs/editor-layout.md` describes the header minimum height and the empty state without a bottom border.
- [x] `pnpm build:ts` and `pnpm lint` pass.

## Open questions

## Notes

- Implemented as proposed: `min-h-6` on the `PanelSection` header row and `className="border-b-0"` on the empty-state section. Checked that `cn` (`cnfast`) drops `border-b` when `border-b-0` is passed.
- The visual criteria (alignment, 1024x768) follow from the class changes but were not checked in a browser by the developer; qa should confirm them.

## QA review
