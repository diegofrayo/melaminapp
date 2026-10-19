# mlm-18: Objects list fills the editor panel when nothing is selected

- **ID**: mlm-18
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: small
- **Ship**: main
- **Shipped**: committed on main
- **Started**: 2026-10-19 15:47
- **Finished**: 2026-10-19 16:04
- **Duration**: 17m

## Request

> when nothing is selected, i want that the objects container fills up the available space in the editor panel

## Problem

The side panel (`src/features/editor-panel/editor-panel.tsx:9`) is an `<aside className="flex h-full flex-col overflow-y-auto ...">` with three children: `SceneObjectsList`, `SelectionInspector` and `EditorShortcuts`.

- `SceneObjectsList` (`src/features/editor-panel/components/scene-objects-list.tsx:68-106`) renders a `PanelSection` whose `<ul>` has a fixed cap, `max-h-64` (16rem) with `overflow-y-auto` (`:74`). `PanelSection` (`src/features/editor-panel/components/panel-section.tsx:10`) is a plain `flex flex-col gap-2 border-b p-4` section and takes no `className`, so it is only as tall as its content.
- `SelectionInspector` (`src/features/editor-panel/components/selection-inspector.tsx:10`) returns `null` when `selection.kind === "none"`.
- `EditorShortcuts` (`src/features/editor-panel/components/editor-shortcuts.tsx:13`) is pushed to the bottom with `mt-auto`.

So with nothing selected and more than ~16rem of items, the list scrolls inside a 16rem box while the rest of the panel, between the list and the shortcuts at the bottom, is empty.

Repro: open a scene with many objects (e.g. 20+), click empty space to clear the selection: the list is cut at 16rem and scrolls, with a large blank area below it.

## Proposed approach

Only the "nothing selected" case changes; with a selection (object, objects or group) the layout stays exactly as today (list capped at `max-h-64`, inspector below it).

1. `panel-section.tsx`: add an optional `className` prop merged with `cn()` into the section's classes.
2. `scene-objects-list.tsx`: compute `isNothingSelected` from `selection.kind === "none"` (the component already calls `useSelection()`). When true:
   - the `PanelSection` gets `flex-1` so it takes the free height between the top of the panel and the shortcuts (the shortcuts keep `mt-auto` and stay at the bottom);
   - the `<ul>` drops `max-h-64` and gets `min-h-64 flex-1` (keeping `overflow-y-auto`), so it fills the section and scrolls internally when its items are taller.
   When false, keep the current `max-h-64` classes. Build both variants with `cn()` in the component's `classes`/STYLES block, following the file's existing style.
3. The `min-h-64` floor means that when there isn't enough room (short window, or the shortcuts list expanded), the list stays at least 16rem tall and the whole panel scrolls, as it does today, instead of the list collapsing to nothing.
4. `docs/specs/editor-layout.md`, "Side panel" section: add one sentence saying that with nothing selected the objects list grows to fill the panel's free height (scrolling internally), and with a selection it is capped and the inspector is shown below it.

Rejected:

- Always letting the list fill the space, even with a selection: it would push the inspector down or squeeze it; the user only asked for the no-selection case.
- Dropping the cap without `flex-1` (list grows to its content): a long list would push the shortcuts out of view and scroll the whole panel instead of the list.

## Acceptance criteria

- [ ] With nothing selected and a scene with many objects/groups, the objects list area extends from its title down to just above the shortcuts header ("Teclado y ratón"), with no blank gap between them, and the list scrolls inside that area; the panel itself does not scroll (shortcuts collapsed, normal window height).
- [ ] With nothing selected and only a few objects (or an empty scene), the objects section still fills the free height (the empty space is inside the section, above its bottom border), and the shortcuts header stays at the bottom of the panel.
- [ ] With an object, several objects or a group selected, the list is capped at 16rem (`max-h-64`) and scrolls internally, and the inspector shows below it, exactly as before.
- [ ] Selecting and clearing the selection switches between the two layouts immediately; selecting an object from the 3D view still scrolls the list to show the selected item.
- [ ] With nothing selected and the shortcuts list expanded (or a short window), the objects list stays at least 16rem tall and the panel scrolls to reach the shortcuts.
- [ ] The "show all" hidden-objects button and the empty-scene message still appear in the objects section when applicable.
- [x] `docs/specs/editor-layout.md` describes the new behavior.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- `scene-objects-list.tsx` went over the 300-line `max-lines` limit with the new styles, so `ObjectListItem` moved unchanged to `src/features/editor-panel/components/object-list-item.tsx`, and the shared `isToggleClick` helper to `src/features/editor-panel/utils/is-toggle-click.ts`. No behavior change.
- The pre-existing uncommitted `pr-2` on the list's `<ul>` was kept (it is in both class variants).
- Layout criteria were implemented as specified but not verified in a browser; `pnpm build` was not run (not requested for this round, no route/config changes). `build:ts` and `lint` pass (lint shows only the 10 pre-existing `no-console` warnings).

## QA review

### Round 1: 2026-10-19: FAIL
- Checks: build:ts ✅, lint ✅ (10 pre-existing `no-console` warnings), build ✅
- Criteria: AC1 ❌ · AC2 ✅ (code) 🖐 · AC3 ✅ (code) 🖐 · AC4 ✅ (code) 🖐 · AC5 ✅ (code) 🖐 · AC6 ✅ · AC7 ✅ · AC8 ✅
- Issues:
  1. **[major]** `src/features/editor-panel/components/scene-objects-list.tsx:53` (`section: cn(isNothingSelected && "flex-1")`): the objects `<section>` is a column flex item of the panel `<aside>` with the default `min-height: auto`, so it can't shrink below its content height. With a long list and nothing selected, the section (and the `<ul>`, which has no `max-height` in this state) grow to the full list height, the list never scrolls internally and the whole panel scrolls instead, pushing "Teclado y ratón" out of view. Reproduced with the same CSS in headless Chrome: 700 px panel, 60 rows → section 1788 px, panel `scrollHeight` 1807, `ul.scrollHeight === ul.clientHeight`. Expected (AC1): the section stops at the shortcuts header and the list scrolls inside it. Note: adding only `min-h-0` to the section fixes the tall-window case but breaks AC5: on a short panel (300 px) the section shrinks below the list's `min-h-64` and the list overflows on top of the shortcuts (ul bottom 348 px vs shortcuts top 255 px). A layout that passed both cases in the same repro: put the floor on the section instead of the list, e.g. section `flex-1 min-h-80` (or similar: 16rem list + title + padding) and list `flex-1` with no `min-h-64` (a scroll container already has an automatic min height of 0).
- Out of scope (sent to backlog): none.

### Round 2: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (10 pre-existing `no-console` warnings), build ✅
- Criteria: AC1 ✅ (repro) 🖐 · AC2 ✅ (repro) 🖐 · AC3 ✅ (code) 🖐 · AC4 ✅ (code) 🖐 · AC5 ✅ (repro) 🖐 · AC6 ✅ · AC7 ✅ · AC8 ✅
- Round-1 issue 1 fixed: `scene-objects-list.tsx:55-56` now puts the floor on the section (`min-h-80 flex-1`) and the list is `flex-1` (no `min-h-64`). Headless Chrome repro with the same CSS: 700 px panel, 60 rows → panel does not scroll (`scrollHeight === clientHeight`), list scrolls internally (547 / 1080 px), section bottom = shortcuts top; 3 and 0 rows → section still fills down to the shortcuts; 300 px panel → section stops at its floor, panel scrolls, list bottom stays above the shortcuts top. The user's `pr-2` is kept in both list variants; the spec (`docs/specs/editor-layout.md`, "Side panel") matches the implementation.
- Issues:
  1. **[minor]** `src/features/editor-panel/components/scene-objects-list.tsx:55`: the 20rem floor is on the section, so on a short window with hidden objects (the "Mostrar todo" button takes ~40 px of the section) or an empty scene (empty-scene message) the list ends up slightly under 16rem (~224 px instead of 256). Still usable and scrolls; not blocking.
- Out of scope (sent to backlog): none.
