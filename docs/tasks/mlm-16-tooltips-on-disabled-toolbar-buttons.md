# mlm-16: Tooltips don't show on disabled toolbar buttons

- **ID**: mlm-16
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/4 (`docs/tasks/mlm-14-editor-top-toolbar.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

Out-of-scope finding from the QA review of mlm-14 (round 1, recorded in `docs/plans/mlm-14-editor-top-toolbar.md`, QA review section):

> Affected: `src/features/editor-toolbar/components/toolbar-button.tsx:35`, the Save button in `src/features/pages/editor/components/project-controls.tsx`, and `src/features/pages/editor/components/sync-project-button.tsx`. These buttons use native `disabled`, so depending on the browser their Base UI tooltip may not appear on hover, and they can't get keyboard focus. Before mlm-14, their native `title` text showed on hover. Repro: undo until nothing is left, then hover the undo button. Possible fix: use `aria-disabled` and a disabled style instead of native `disabled` (blocking the click in the handler), or accept the behaviour.

## Problem

The toolbar and the Tooltip primitive were added by mlm-14 and are on branch `feat/mlm-14-editor-top-toolbar` (PR #4), not yet on `main`. Start this task once mlm-14 is merged.

- `Tooltip` (`src/components/primitive/tooltip/tooltip.tsx`) renders its child as the Base UI `Tooltip.Trigger` (`render={children}`), so the trigger is the button itself, with no wrapper.
- Buttons that pass native `disabled` to that trigger:
  - `ToolbarButton` (`src/features/editor-toolbar/components/toolbar-button.tsx:34-46`): `disabled={isDisabled}` at `:39`. Used by undo/redo and the other toolbar actions that can be disabled.
  - Save button in `src/features/pages/editor/components/project-controls.tsx:189-201`: `disabled={!hasUnsavedChanges}` at `:193`.
  - `src/features/pages/editor/components/sync-project-button.tsx:70-87`: `disabled={isSyncing}` at `:74`.
- A natively disabled `<button>` doesn't fire pointer events in some browsers and is removed from the tab order, so the Base UI tooltip may never open on hover and never opens on focus. Before mlm-14 these buttons had a native `title`, which browsers show on hover even when the button is disabled, so the hint was always available.

**Repro**: open the editor, make a change, undo until there is nothing left to undo, then hover the undo button (and try tabbing to it). The tooltip doesn't appear (browser-dependent) and the button can't be focused.

## Proposed approach

Depends on the open question below. Candidates from QA:

- Keep the buttons focusable and hoverable: replace native `disabled` with `aria-disabled` plus a disabled style (same look as the current disabled `Button`), and ignore the click while disabled (in `ToolbarButton`'s click handling and the Save/Sync handlers). Keyboard shortcuts that trigger the same actions (e.g. Ctrl/Cmd+S clicking the Save button) must also do nothing while disabled. If this is chosen, consider supporting it once in the `Button` primitive or in `ToolbarButton` rather than per call site.
- Accept the behaviour: no code change, close the task.

## Acceptance criteria

(Assuming the `aria-disabled` option is chosen; to be confirmed with the open question.)

- [ ] With nothing to undo, hovering the undo button shows its tooltip, and the button can be reached with Tab and shows its tooltip on focus. Same for redo and the other disableable toolbar buttons.
- [ ] Clicking, pressing Enter/Space on, or using the keyboard shortcut of a disabled toolbar button does nothing (no undo/redo, no history entry).
- [ ] With no unsaved changes, the Save button shows its tooltip on hover/focus and clicking it (or Ctrl/Cmd+S) doesn't save.
- [ ] While a sync is running, the sync button shows its tooltip on hover/focus and clicking it doesn't start another sync.
- [ ] Disabled buttons look the same as before (disabled style) and expose `aria-disabled="true"` to assistive technology.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

- Fix or accept? Should disabled buttons stay focusable with a visible tooltip (switch to `aria-disabled` + disabled style, blocking the click in the handler), or is it acceptable that disabled buttons show no tooltip and can't be focused?

## QA review
