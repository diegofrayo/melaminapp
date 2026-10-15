# mlm-06: Stop double clicks on resize handles from reaching the object behind

- **ID**: mlm-06
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-15
- **Source**: QA review of the mlm-02 branch `feat/mlm-02-moving-mode` (`docs/tasks/mlm-02-moving-mode.md`, QA review Round 2 in `docs/plans/mlm-02-moving-mode.md`)
- **Size**: small
- **Ship**: main
- **Shipped**:

## Request

QA finding (out of scope of mlm-02, pre-existing):

> Double click on a resize handle passes through to the object behind it. `src/features/editor-3d/scene/scene-object-node.tsx:33-38` (`handleDoubleClick`) together with `src/features/editor-3d/interactions/resize/resize-handle.tsx:118-126` (the handle mesh has no `onDoubleClick`; mlm-02 added an `onClick` with stopPropagation, but `dblclick` is not stopped). The object behind the handle selects itself alone (`mode: "single"`) and starts its rename.

## Problem

- R3F dispatches pointer/mouse events to every object under the pointer, nearest first, until one calls `stopPropagation()`.
- The resize handle mesh (`resize-handle.tsx:120-125`) handles `onClick` (stops propagation, `:102-104`), `onPointerDown`, `onPointerOver` and `onPointerOut`, but not `onDoubleClick`.
- So a `dblclick` on a handle reaches the `SceneObjectNode` behind it, whose `handleDoubleClick` (`scene-object-node.tsx:33-38`) calls `editorCommands.selectObject(object.id, { mode: "single" })` and `editorCommands.startObjectRename(object.id)`.

**Repro**:
1. Select a group.
2. Double click one of the group's resize handles without dragging.

**Expected**: the selection doesn't change and no rename starts. **Actual**: the selection collapses to the single board behind the handle and its name goes into edit mode in the objects list.

## Proposed approach

Add an `onDoubleClick` handler on the handle mesh in `resize-handle.tsx` that only calls `event.stopPropagation()`, next to `handleClick` (extend its `// NOTE:` to cover double clicks, or reuse the same handler for both events since it only stops propagation).

Rejected: checking in `SceneObjectNode.handleDoubleClick` whether the hit was a handle (couples the object node to the resize interaction).

## Acceptance criteria

- [ ] With a group selected, double clicking one of its resize handles leaves the group selected and doesn't start a rename in the objects list.
- [ ] With a single object selected, double clicking one of its resize handles keeps it selected and doesn't start a rename.
- [ ] Double clicking an object (not a handle) still selects it alone and starts its rename.
- [ ] Single clicks and drags on resize handles behave as before.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
