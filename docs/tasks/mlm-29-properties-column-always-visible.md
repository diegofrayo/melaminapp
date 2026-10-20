# mlm-29: Properties column always visible, with an empty state when nothing is selected

- **ID**: mlm-29
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: small
- **Ship**: main
- **Shipped**: 9ceb461 (main)
- **Started**: 2026-10-19 21:52
- **Finished**: 2026-10-19 22:00
- **Duration**: 8m

## Request

> i want that the column that displays the object properties is always visible
> if there is no selected object, just display the column with the white bg and title that says "no object selected" or something like this.
> do this change directly in main

## Problem

`EditorPanel` (`src/features/editor-panel/editor-panel.tsx:25-33`) renders the properties column (`role="region"`, `aria-label` "Propiedades", `w-80`) only when `hasSelection` (`selection.kind !== "none"`). With nothing selected the panel is 320px wide; with a selection it becomes 640px and the 3D view gets narrower. `SelectionInspector` (`src/features/editor-panel/components/selection-inspector.tsx:10`) also returns `null` for `kind === "none"`.

The user wants the column always visible, so the panel is always 640px and the 3D view doesn't change width when the selection appears or clears.

## Proposed approach

1. `editor-panel.content.ts`: add `inspector.noSelection: t({ es: "Ningún objeto seleccionado" })`.
2. `selection-inspector.tsx`: for `selection.kind === "none"`, instead of `null`, render a `PanelSection` (`./panel-section`) with `title={content.inspector.noSelection.value}` and no body (children `null`). This gives the same title style as the other column/section titles ("Objetos", "Propiedades": `h2`, `text-xs uppercase tracking-wide text-neutral-500`) with the section's `p-4` and bottom border. The return type becomes `React.ReactElement`. Below it the column stays empty and white (the `<aside>` is `bg-white`).
3. `editor-panel.tsx`: remove the `hasSelection` condition (and the now-unused computed state) so the properties column `Box` is always rendered, with the same classes and `aria-label`. Update the component's comment: the panel is a fixed 640px, the properties column is always present; drop the NOTE about the width switch (there's no switch anymore).
4. Docs:
   - `docs/specs/editor-layout.md`: "Main files" entry for `editor-panel.tsx` (line 16: drop "only with a selection", mention the empty state); "Side panel" item 1 (line 57: always rendered, "Ningún objeto seleccionado" title when `useSelection().kind === "none"`); the paragraph at line 60 (panel always 640px, the objects column at the right edge); "Canvas sizing" (line 66: the panel width no longer changes with the selection, remove the 320px ↔ 640px explanation); also line 7, where the `auto` column "lets the panel size itself (320px or 640px)", should say 640px.
   - `CLAUDE.md`, "Editor panel" section: replace "shown only while something is selected" and "the panel sizes itself (320px or 640px)" with: the properties column is always shown (an empty state titled "Ningún objeto seleccionado" when nothing is selected) and the panel is 640px. Only that section; don't touch the rest of the file.

Rejected:

- Rendering the empty state in `EditorPanel` instead of `SelectionInspector`: `SelectionInspector` already switches on `selection.kind`, so the `none` case belongs there.
- Reusing `InspectorHeader` (grey `bg-neutral-50` header with an icon): the user asked for a white column with a title; `PanelSection`'s title matches the existing column titles.
- Adding a hint text under the title (e.g. "Selecciona un objeto..."): the user asked for just the title.

## Acceptance criteria

- [x] With nothing selected (e.g. after loading an empty scene or clicking empty space in the 3D view), the panel shows two 320px columns: on the left a white column whose only content is the title "NINGÚN OBJETO SELECCIONADO" (rendered uppercase, same font size, color and padding as the "Objetos" title), and the objects column on the right.
- [x] The properties column keeps `role="region"` and `aria-label` "Propiedades" in both states.
- [x] Selecting an object, several objects or a group replaces the empty state with the same inspector as before (header, Propiedades/Posición/Rotación/Acciones sections); clearing the selection shows the empty state again.
- [x] The panel is 640px wide at all times: selecting and clearing the selection doesn't change the width of the 3D view, and the objects column keeps its position and scroll position.
- [x] The empty-state text comes from `editor-panel.content.ts` (no inline string in the component).
- [x] `docs/specs/editor-layout.md` and the "Editor panel" section of `CLAUDE.md` describe the always-visible column and the fixed 640px panel; no mention of the 320px/640px switch remains in either (nor in the `editor-panel.tsx` comment).
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- Implemented as proposed. The width-switch NOTE in `editor-panel.tsx` was removed; the "Canvas sizing" section of `docs/specs/editor-layout.md` now says the panel width is fixed.
- The 640px width and the visual match with the "Objetos" title were checked by reading the code (same `PanelSection` and `w-80` columns), not in a browser.

## QA review

### Round 1: 2026-10-19: PASS

- Checks: build:ts ✅, lint ✅ (0 errors, 10 pre-existing warnings in vendored code), build ✅
- Criteria: AC1 ✅ · AC2 ✅ · AC3 ✅ · AC4 ✅ · AC5 ✅ · AC6 ✅ · AC7 ✅
- Verified in a browser (Playwright + Chrome against `next start`, 1600 × 900): panel 640 px and canvas 960 px in every state (empty scene, single object, Ctrl/⌘ multi-selection, group, Escape, click on empty canvas, undo); both regions 320 px, "Propiedades" at x=960 and "Objetos" at x=1280 in every state; empty state renders "NINGÚN OBJETO SELECCIONADO" with the same font size (12 px), weight, color, letter spacing, uppercase and 16 px section padding as "OBJETOS". The title sits 4 px higher than "OBJETOS" (see out of scope).
- Issues: none.
- Out of scope (sent to backlog):
  - Empty-state title is 4 px higher than the "Objetos" title, and its section's bottom border has no counterpart in the objects column (the "Nueva categoría" button makes the objects header row taller).
  - With the fixed 640 px panel the 3D view gets very narrow on small windows (260 px at a 900 px window, 60 px at 700 px); there's no minimum canvas width or collapsible column.
