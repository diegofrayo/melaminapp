# mlm-04: Ctrl + click on macOS may not toggle the selection

- **ID**: mlm-04
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-15
- **Source**: QA review of the mlm-02 branch `feat/mlm-02-moving-mode` (`docs/tasks/mlm-02-moving-mode.md`, QA review Round 1 in `docs/plans/mlm-02-moving-mode.md`)
- **Size**: small
- **Ship**: main
- **Shipped**:

## Request

QA finding (out of scope of mlm-02, needs a manual check):

> Ctrl + click on macOS may not toggle selection. `src/features/editor-3d/interactions/move/use-move-interaction.ts:131` now toggles selection on `click` when moving mode is off. On macOS, Ctrl + click is a secondary click, so the browser may send `contextmenu` and no `click`. Before mlm-02 the toggle ran on pointerdown, so it worked. Repro: macOS, moving mode off, Ctrl + click an object. ⌘ + click is unaffected.

## Problem

- Suspected, not confirmed. With moving mode off, the selection only changes in `handleClick` (`use-move-interaction.ts:124-136`), bound to the object's `onClick` in `scene-object-node.tsx:70`. `handlePointerDown` returns early when moving mode is off (`use-move-interaction.ts:50`).
- On macOS, Ctrl + click with the primary button is treated as a secondary click: browsers fire `pointerdown`/`mousedown` (button 0, `ctrlKey` true) and `contextmenu`, but usually no `click`. If so, `handleClick` never runs and Ctrl + click does nothing.
- With moving mode on, the toggle still happens on pointer down (`use-move-interaction.ts:54-57`), so only moving mode off is affected. ⌘ + click fires a normal `click` and works.
- The insert menu isn't affected: `use-insert-menu-trigger.ts` only opens on `button === 2` and already calls `preventDefault` on `contextmenu`.

**Repro**:
1. On macOS (check Chrome, Safari and Firefox), open a project with at least two objects, moving mode off.
2. Click one object, then Ctrl + click the other.

**Expected**: the second object is added to the selection (and Ctrl + click again removes it). **Actual (suspected)**: nothing happens.

## Proposed approach

1. **Confirm first** in each macOS browser (e.g. log the events reaching the object's `onClick` / `onContextMenu`). If `click` does fire everywhere, close the task with a note.
2. If it doesn't: add an `onContextMenu` handler for the object (exposed from `useMoveInteraction` next to `handleClick`, bound in `scene-object-node.tsx`) that, when moving mode is off, `nativeEvent.ctrlKey` is true and `nativeEvent.button === 0` (the macOS Ctrl + click; a real right click has `button === 2`), toggles the object with `editorCommands.selectObject(object.id, { mode: "toggle" })` and stops propagation. Apply the same `event.delta > DRAG_THRESHOLD_PX` guard as `handleClick`, so a Ctrl + drag that orbited the camera doesn't change the selection.

Rejected: going back to toggling on pointer down when moving mode is off (a Ctrl + drag meant to orbit the camera would change the selection, which mlm-02 deliberately avoided).

## Acceptance criteria

- [ ] On macOS (Chrome, Safari, Firefox), moving mode off: Ctrl + click on an unselected object adds it to the selection; Ctrl + click on a selected object removes it.
- [ ] ⌘ + click keeps toggling the selection, and a plain click keeps replacing it, with moving mode off.
- [ ] A Ctrl + drag starting on an object with moving mode off orbits the camera without changing the selection.
- [ ] A right click (without dragging) still opens the insert menu and doesn't change the selection.
- [ ] Moving mode on: Ctrl/⌘ + click still toggles exactly once (no double toggle from pointer down plus the new handler).
- [ ] On Windows/Linux, Ctrl + click behaves as before.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
