# mlm-21: Keep the moved object under the pointer when the canvas resizes mid-drag

- **ID**: mlm-21
- **Type**: improvement
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of b2e0a69 (`docs/tasks/mlm-19-two-column-editor-panel-and-shortcuts-modal.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

QA finding (mlm-19, round 2, out of scope):

> the travel of the first drag move after the resize is dropped (re-anchor uses the current ray), so the object ends up offset from the pointer by the canvas shift; minor polish, a few px with a real mouse.

## Problem

`src/features/editor-3d/interactions/move/use-move-interaction.ts:97-103`: when the canvas size changes mid-drag (pressing on an unselected object in moving mode selects it, which opens the properties column and narrows the canvas by 320px), `onDragMove` re-anchors with `reanchorUnderPointer(anchor, ray)` (`:165-170`), taking the grab point from the **current** pointer ray. Consequences:

- All pointer travel from pointer down up to the first move after the resize is dropped (that move produces a zero delta).
- The grab point is no longer the point of the object under the pointer: the object stays shifted relative to the pointer by the canvas shift (~160px at the canvas center) for the rest of the drag.

Repro: nothing selected, moving mode on (M), press on a sheet and move 30px in a single pointer event after the panel resized: the position doesn't change, and as the drag continues the object follows the pointer ~160px away from it instead of staying under it.

## Proposed approach

Rebuild the grab point from the pointer-down screen position with the resized camera, instead of from the current pointer ray:

1. In `handlePointerDown`, store the pointer-down client coordinates (`event.nativeEvent.clientX/clientY`).
2. When `hasViewportChanged` is true, build a ray through those coordinates with the current camera and canvas rect (same NDC math as `use-drag-interaction.ts:60-65`, `THREE.Raycaster.setFromCamera`), intersect it with `anchor.plane`, and use that hit as the new grab point (adjusted by any movement already applied, i.e. relative to `anchor.position`/`lastPosition` as the mode-switch re-anchor does). The current `ray` is then used normally, so the delta includes the full travel since pointer down and the grabbed point stays under the pointer.
3. If the pointer-down ray misses the plane, fall back to the current `reanchorUnderPointer` behavior.
4. Keep the mode-switch re-anchor (Shift) unchanged. If the ray-building helper is shared with `use-drag-interaction.ts`, extract it into `interactions/ray-math.ts`.

Developer to confirm that by the time of the first post-resize move, `get().camera` and the canvas rect already reflect the new size (QA's round-2 run suggests so).

Rejected: delaying the drag until the resize settles: adds latency and still needs a re-anchor.

## Acceptance criteria

- [ ] Nothing selected, moving mode on: press on a sheet and drag; after the properties column opens, the point of the sheet that was pressed stays under the pointer for the rest of the drag (no constant ~160px offset).
- [ ] The travel made before the resize is not lost: a single 30px move right after the resize moves the sheet by the corresponding distance instead of 0.
- [ ] No jump on the first drag move after the resize (the mlm-19 round-1 issue stays fixed: a 4px move changes the position by at most one snap step).
- [ ] Drags with an existing selection (no resize) and Shift vertical moves behave as before; one undo restores the whole drag.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
