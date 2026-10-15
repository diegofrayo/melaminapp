# mlm-05: Keep the grabbing cursor for the whole drag

- **ID**: mlm-05
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-15
- **Source**: QA review of the mlm-02 branch `feat/mlm-02-moving-mode` (`docs/tasks/mlm-02-moving-mode.md`, QA review Round 1 in `docs/plans/mlm-02-moving-mode.md`)
- **Size**: small
- **Ship**: main
- **Shipped**:

## Request

QA finding (out of scope of mlm-02, pre-existing):

> The cursor drops to `auto` during a drag (pre-existing behaviour, now also going through the new cursor effect). `src/features/editor-3d/scene/scene-object-node.tsx:52-62`: when the pointer leaves the object during a drag (e.g. snapping pulls the object away from the pointer), the cursor changes from `grabbing` to `auto`. Repro: moving mode on, drag an object slowly next to another so it snaps a few cm away from the pointer.

## Problem

- `useDragInteraction` (`src/features/editor-3d/interactions/use-drag-interaction.ts:55-56`) sets `document.body.style.cursor = "grabbing"` when a drag starts, and restores the previous cursor at the end only if it's still `grabbing` (`:77-79`).
- Hover cursors write the same inline style: `SceneObjectNode`'s `updateHoverCursor` effect (`scene-object-node.tsx:52-63`) and drei's `useCursor` in `resize-handle.tsx:40`. When the pointer leaves the object during a drag (`onPointerOut`, `scene-object-node.tsx:45-47`), the effect cleanup sets the cursor to `auto`; entering another object sets `pointer`/`move`. Both overwrite `grabbing` mid-drag.
- After the drag, `use-drag-interaction.ts:79` sees the cursor isn't `grabbing` and keeps the overwritten one, which is right for the end state but means the cursor was wrong for the rest of the drag.
- Affects moving objects (snapping or fast moves leave the pointer off the object) and resize handles (the pointer easily leaves the small handle).

**Repro**:
1. Moving mode on, select an object.
2. Drag it slowly next to another object so it snaps a few cm away from the pointer (or drag a resize handle quickly).

**Expected**: the cursor stays `grabbing` until the button is released. **Actual**: it switches to `auto` (or to another object's hover cursor).

## Proposed approach

Make the drag cursor win over hover cursors instead of competing for the same inline style: while dragging, `use-drag-interaction.ts` adds a class to `document.body` (e.g. `is-dragging`) whose global style sets `cursor: grabbing !important` (a stylesheet `!important` rule beats a non-important inline style), and removes it on pointer up/cancel. Hover effects keep updating the inline cursor underneath, so when the drag ends the cursor is already the correct hover state for whatever is under the pointer; the `previousCursor` save/restore logic can be removed. Add the rule to the app's global stylesheet.

Rejected: a `isDragging` flag in the interaction store checked by every hover-cursor effect (touches every cursor user, including drei's `useCursor`, which can't be gated); pointer capture on the object (R3F `setPointerCapture` keeps the hover, but drags already listen on `window` and capture changes which object receives `pointerout`/`pointerover`).

## Acceptance criteria

- [ ] Moving an object with moving mode on: the cursor is `grabbing` from the moment the drag starts until release, even when snapping moves the object away from the pointer or the pointer passes over other objects or empty space.
- [ ] Dragging a resize handle: the cursor stays `grabbing` for the whole drag, even when the pointer leaves the handle.
- [ ] After release, the cursor matches what's under the pointer: `move` over a selected object in moving mode, `pointer` over another object, the resize cursor over a handle, default over empty space.
- [ ] A click without dragging (below the 3 px threshold) never shows `grabbing`.
- [ ] Orbiting the camera and box selection (crosshair cursor) are unaffected.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
