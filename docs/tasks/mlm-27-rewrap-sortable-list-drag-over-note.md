# mlm-27: Re-wrap the drag over NOTE comment in use-sortable-list-item

- **ID**: mlm-27
- **Type**: improvement
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of 5ab18a6 / https://github.com/diegofrayo/melamina-3d/pull/6 (`docs/tasks/mlm-26-move-selection-to-category.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (mlm-26, out of scope):

> `src/features/editor-panel/hooks/use-sortable-list-item.ts:93`: the edited NOTE comment line ("Not accepted drags (including every selection drag) are not handled, so they bubble up to the parent item (e.g. a group") runs past the ~100-column wrap of the rest of that comment block. Cosmetic only.

## Problem

The `// NOTE:` comment above `handleDragOver` in `src/features/editor-panel/hooks/use-sortable-list-item.ts:93-95` was edited in mlm-26 and its first line is now much longer than the other two, which wrap at about 100 columns. Prettier doesn't wrap comments, so it stays inconsistent.

## Proposed approach

Re-wrap the three-line comment at about 100 columns, keeping the `// NOTE: ` prefix on the first line and the `//       ` continuation indent on the others. Don't change the wording. No code changes.

## Acceptance criteria

- [ ] Every line of the NOTE comment above `handleDragOver` in `use-sortable-list-item.ts` fits within about 100 columns (tabs counted as the project's Prettier tab width), and the continuation lines keep the aligned `//       ` indent.
- [ ] The comment's wording is the same as before; the diff touches only those comment lines.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
