# mlm-10: Cancel the box selection rectangle when the mode changes mid-drag

- **ID**: mlm-10
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of f60229a (`docs/tasks/mlm-08-exclusive-moving-and-box-selection-modes.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

Out-of-scope finding from the QA review of mlm-08:

> - Where: `src/features/editor-3d/interactions/box-selection/use-box-selection.ts:37-67`
> - Problem: the drag adds pointermove/pointerup/pointercancel listeners to `window`. The effect cleanup doesn't remove them, so they survive when box selection is turned off in the middle of a drag.
> - Repro: 1) Turn box selection on (B). 2) Start dragging a rectangle and, without releasing, press M (or B, or Esc). 3) Keep moving the mouse, then release.
> - Actual: the rectangle keeps being drawn even though box selection is off, and the selection is replaced on release.
> - Expected: switching mode mid-drag cancels the rectangle.
> - History: this already happened with B and Esc; mlm-08 added M as another trigger.
> - Possible fix: the effect cleanup cancels an in-progress drag.

## Problem

In `useBoxSelection` (`src/features/editor-3d/interactions/box-selection/use-box-selection.ts`), the `listenToBoxSelection` effect only runs while `isBoxSelectionActive` is true (`:33`). Each left-button `pointerdown` (`handlePointerDown`, `:38-69`) registers `pointermove`, `pointerup` and `pointercancel` listeners on `window` (`:66-68`), and only `handlePointerUp` removes them (`:56-64`).

The effect cleanup (`:93-97`) removes the container listeners (`pointerdown`, `click`, `dblclick`) but not the per-drag `window` listeners, which are local to the closure of `handlePointerDown`. So when box selection is turned off during a drag (B toggles it, Esc, or M which turns on moving mode and, since mlm-08, turns box selection off), the drag keeps running:

- `handlePointerMove` keeps calling `setSelectionRectangle(rectangle)` (`:53`), so the rectangle overlay is still drawn.
- On release, `handlePointerUp` calls `editorCommands.selectObjects(..., { mode: "replace" | "add" })` (`:61-63`), changing the selection although the mode is off.

**Repro**:

1. Turn box selection on (B).
2. Start dragging a rectangle over some objects and, without releasing, press M (or B, or Esc).
3. Keep moving the mouse, then release.

**Actual**: the rectangle keeps following the pointer and the selection is replaced (or extended) on release.
**Expected**: the rectangle disappears as soon as the mode changes, and releasing doesn't change the selection.

## Proposed approach

Make the effect cleanup cancel an in-progress drag:

- In `listenToBoxSelection`, keep a reference (in the effect scope, e.g. a `cancelDrag: (() => void) | null` variable) to a function that removes the three `window` listeners of the current drag and calls `setSelectionRectangle(null)`, without selecting anything.
- `handlePointerDown` sets it when the drag starts; `handlePointerUp` reuses the same listener removal and clears the reference before selecting.
- The effect cleanup calls it (if set) besides removing the container listeners.

Rejected:

- Checking `useInteractionStore.getState().isBoxSelectionActive` inside the move/up handlers: leaves dangling listeners until release and duplicates the mode state check; the cleanup is the natural place.
- Keeping the drag listeners on the container instead of `window`: loses moves/releases outside the canvas.

## Acceptance criteria

- [ ] With box selection on, start a rectangle drag and press M mid-drag: the rectangle disappears immediately, moving the mouse doesn't draw it again, and releasing doesn't change the selection (the previous selection is kept).
- [ ] Same result when pressing B or Esc mid-drag instead of M.
- [ ] After cancelling, the new mode works normally (M: objects can be moved; B again: a new rectangle drag selects as before).
- [ ] A normal box selection drag (no mode change) still selects the objects touching the rectangle, with Shift / Ctrl/⌘ adding to the selection, and a click without dragging still selects the object under the pointer or clears the selection.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
