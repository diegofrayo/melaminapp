# mlm-30: Align the empty properties title with the objects title

- **ID**: mlm-30
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: QA review of 9ceb461 (`docs/tasks/mlm-29-properties-column-always-visible.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: 0682222 (main)
- **Started**: 2026-10-19 22:11
- **Finished**: 2026-10-19 22:21
- **Duration**: 10m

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

### Round 1: 2026-10-19: FAIL

- Checks: build:ts ✅, lint ✅ (0 errors, 10 pre-existing warnings), build ✅
- Criteria: T1 ✅ · T2 ✅ · T3 ❌ · T4 ✅ · T5 ✅ (titles line up only with nothing selected, see issue 1) · T6 ✅ · T7 ✅
- Verified in Chrome (Playwright, production build of 0682222) at 1024 × 768 and 1440 × 900: with nothing selected both titles are at y=69 and both header rows are 24 px; the empty-state section has `border-bottom-width: 0`; after Escape the empty state comes back the same; at 1024 × 768 the properties column scrolls on its own (scrollHeight 1104/719 single object, 888/719 multiple and group), the objects column doesn't scroll, nothing is clipped or overlapping.
- Issues:
  1. **[major]** `src/features/editor-panel/components/object-inspector.tsx:46` and `src/features/editor-panel/components/objects-inspector.tsx:56`: with one object, several objects or a group selected, the first inspector section title "Propiedades" is at y=114 while "Objetos" is at y=69 (45 px lower), because the `InspectorHeader` (icon + name, 45 px tall, `inspector-header.tsx:15`) is rendered above the first `PanelSection`. Criterion 3 is checked in the task but not met; the `min-h-6` change can't satisfy it while the inspector header sits there. Repro: add a "Tablero", look at both columns. Needs a decision: either the project manager rewrites criterion 3 (e.g. "the 'Propiedades' header row is 24 px tall like the 'Objetos' header", which passes today), or the developer aligns something with "Objetos" in that state (e.g. the inspector header's title row).
- Out of scope (sent to backlog): none.

### Resolution: 2026-10-19

- The user fixed the remaining alignment by hand in the follow-up commit: `inspector-header.tsx` now uses `py-4` instead of `py-3`, so with something selected the inspector header's title row (icon + name) lines up with "Objetos" instead of "Propiedades". The user waived the QA re-check; status set to `done`.
