# mlm-20: Editor shortcuts fire inside open Base UI popups (Select, Menu)

- **ID**: mlm-20
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of 820b580 (`docs/tasks/mlm-19-two-column-editor-panel-and-shortcuts-modal.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (mlm-19, round 1, out of scope, pre-existing):

> `src/features/editor-3d/shortcuts/use-editor-shortcuts.ts:119-134` only skips form fields and dialogs, not other Base UI popups: with a measuring tape selected, an open "labels interval" `Select` (`measuring-tape.inspector.tsx:50`, Base UI `role="listbox"`) likely also nudges the tape on ArrowUp/Down and clears the selection on the Esc that closes it (from code, not run; pre-existing).

## Problem

`useEditorShortcuts` (`src/features/editor-3d/shortcuts/use-editor-shortcuts.ts`) listens to `keydown`/`paste` on `window`. `shouldIgnoreEvent` (`:119-121`) only skips events whose target is a form field (`isTypingInFormField`, `:129-134`) or inside `[role="dialog"], [role="alertdialog"]` (`isInsideDialog`, `:125-127`). Base UI's `Select` popup (options list, `role="listbox"`) and menus (`role="menu"`, e.g. a context menu) are neither, so keys used to operate them also reach the editor:

- ArrowUp/ArrowDown move the highlighted option and also nudge the selected objects (`handleSelectedObjectShortcut`, `:108-116`).
- The Esc that closes the list also runs `editorCommands.clearSelection()` (`:45-49`), which since mlm-19 also closes the properties column (and the inspector holding the Select).
- Other single-key shortcuts (`h`, `b`, `m`, Delete/Backspace) may also fire while typing to jump to an option.

Repro (from reading the code, not yet reproduced; confirm first): add a measuring tape, select it, open the "labels interval" `Select` in its inspector (`src/features/editor-3d/objects/measuring-tape/measuring-tape.inspector.tsx:50`), press ArrowDown: check whether the tape's position changes. Press Esc: check whether the list closes and the selection is cleared too.

## Proposed approach

Extend the ignore check in `use-editor-shortcuts.ts` so keys pressed inside any open Base UI popup are skipped:

1. Rename/extend `isInsideDialog` (e.g. `isInsidePopup`) to also match `[role="listbox"]` and `[role="menu"]` (keep `dialog`/`alertdialog`), and update its `// NOTE:` and the hook's top comment.
2. Also skip `keydown` events with `event.defaultPrevented` when Base UI already handled the key (the listener is on `window`, bubbling phase, so it runs after the popup's handlers). Confirm at runtime that Base UI calls `preventDefault()` for the keys involved before relying on it; the role check alone is enough if it doesn't.
3. If the docs mention which events the shortcuts ignore (`docs/specs/editor-layout.md`, added in mlm-19 T4), update that sentence.

Rejected: stopping propagation inside each Select/Menu component: has to be repeated for every popup, and the vendored primitives shouldn't know about the editor.

## Acceptance criteria

- [ ] With a measuring tape selected and the "labels interval" list open, ArrowUp/ArrowDown move the highlighted option and the tape's position (inspector values) does not change.
- [ ] With that list open, Esc closes the list and the tape stays selected (properties column stays open); a second Esc (list closed, focus out of form fields) clears the selection as before.
- [ ] With a context menu open, keys pressed in it don't trigger editor shortcuts (e.g. Delete/Backspace, `h`, arrows).
- [ ] With focus in the 3D view or panel (no popup open), all shortcuts work as before, including Esc leaving box selection then clearing the selection.
- [ ] Shortcuts are still ignored inside dialogs and form fields.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
