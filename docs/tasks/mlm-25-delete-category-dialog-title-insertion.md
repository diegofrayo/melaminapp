# mlm-25: Build the delete category dialog title with an Intlayer insertion

- **ID**: mlm-25
- **Type**: improvement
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

> `src/features/editor-panel/components/delete-category-button.tsx:52`: the dialog title is joined by string concatenation (`¿Eliminar la categoría` + ` "<name>"?`), so the closing `"?` is hardcoded outside editor-panel.content.ts. An Intlayer insertion would be cleaner.

## Problem

`DeleteCategoryButton` builds the `AlertDialog` title as `` `${content.categories.deleteDialog.title.value} "${category.name}"?` `` (`src/features/editor-panel/components/delete-category-button.tsx:52`), with `deleteDialog.title` being only `"¿Eliminar la categoría"` (`src/features/editor-panel/editor-panel.content.ts:36`). Part of the user-facing sentence (the quotes and `?`) lives in the component, against the rule that user-facing text goes in `*.content.ts`.

## Proposed approach

Turn `deleteDialog.title` into an Intlayer insertion with a `name` placeholder (e.g. `insert(t({ es: '¿Eliminar la categoría "{{name}}"?' }))`, confirm the exact `insert`/`t` composition for the installed Intlayer version) and call it with `{ name: category.name }` in `delete-category-button.tsx`, passing a string to `title`. The rendered text must stay the same.

Optional, same pattern: `actionLabel` (`:21`) and the rename label in `category-list-item.tsx:125` also concatenate a content value with the category name; convert them too if it stays a few lines.

Rejected: leaving the concatenation and only moving `"?` into a second content key: still splits one sentence across keys.

## Acceptance criteria

- [ ] Clicking a category's trash button opens a dialog titled exactly `¿Eliminar la categoría "<name>"?` (e.g. `¿Eliminar la categoría "Cocina"?`).
- [ ] `delete-category-button.tsx` contains no hardcoded user-facing characters for the title; the whole sentence is in `editor-panel.content.ts`.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
