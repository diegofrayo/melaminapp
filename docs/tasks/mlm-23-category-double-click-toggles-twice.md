# mlm-23: Double-clicking a category name to rename it flashes its contents open and shut

- **ID**: mlm-23
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/6 (`docs/tasks/mlm-22-objects-list-categories.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (mlm-22, round 1, out of scope):

> `src/features/editor-panel/components/category-list-item.tsx:132-139`: the name button toggles on click and renames on double click, so a double click toggles twice first and the children flash open and shut. Repro: double-click a collapsed category that has contents. Possible fix: delay the single-click toggle, or toggle only from the chevron.

## Problem

In `CategoryListItem` (`src/features/editor-panel/components/category-list-item.tsx`), the category name `Button` has both `onClick={handleToggle}` (`:138`) and `onDoubleClick={handleDoubleClick}` (`:139`). The browser fires `click`, `click`, `dblclick` for a double click, so `onToggle(category.id)` runs twice (expand, collapse) before `setIsRenaming(true)`. With a collapsed category that has groups/objects, the children render for one click and disappear again; the end state is unchanged, but the list visibly jumps. The button's tooltip (`content.categories.clickToToggle`, `editor-panel.content.ts:23`) advertises "Clic para abrir o cerrar, doble clic para renombrar".

Repro: create a category, move an object into it, collapse it, double-click its name: the contents flash open and closed, then the rename input appears.

## Proposed approach

Pending the open question. The two options:

- **A. Delay the single-click toggle**: in `handleToggle` of the name button, schedule the toggle with a short timeout (around the double-click interval, e.g. 250 ms) and cancel it in `handleDoubleClick` (clear the pending timeout on unmount too). The chevron (`CollapseToggle`) keeps toggling immediately. Trade-off: a single click on the name feels slightly delayed.
- **B. Toggle only from the chevron**: drop `onClick` from the name button (single click does nothing, or selects nothing), keep `onDoubleClick` for rename; update `clickToToggle` text in `editor-panel.content.ts` and the `aria-expanded` on the name button (it should move to/stay only on the chevron).

Rejected: checking `event.detail` in `onClick` (`detail === 2`) only skips the second toggle; the first click has already toggled.

## Acceptance criteria

- [ ] Double-clicking the name of a collapsed category with contents opens the rename input without the contents appearing at any point; the category stays collapsed.
- [ ] Double-clicking the name of an expanded category opens the rename input and the category stays expanded (no flash).
- [ ] The chevron still toggles the category on a single click, immediately.
- [ ] The name button's tooltip text matches the new behavior.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

- Which behavior for a single click on the category name: toggle after a short delay (option A), or no toggle, only the chevron toggles (option B)? This changes the user-visible tooltip text.

## QA review
