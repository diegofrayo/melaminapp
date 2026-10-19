# mlm-07: Fix the intermittent `removeChild` error when the selection changes

- **ID**: mlm-07
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: known issues of `docs/plans/mlm-01-initial-implementation.md` (moved here from that plan)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

User: "this file `docs/plans/mlm-01-initial-implementation.md` contains a defined issue, take out from there and create a task for it".

The known issue as it was recorded in the plan:

> **Intermittent `removeChild` error when the selection changes**
>
> - **Symptom**: the browser console sometimes shows `NotFoundError: Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.` It's thrown by React DOM while committing an update. The editor keeps working afterwards.
> - **How to reproduce**: it's intermittent. It showed up once in a normal flow (group boards, duplicate, undo, ungroup, reload), and reliably in a stress test that rapidly changes the selection (select board 1 / board 2, Esc, Ctrl/⌘ + A, Ctrl/⌘ + G, Ctrl/⌘ + Shift + G, undo) and then reloads the page several times.
> - **Suspected cause (not confirmed)**: the dimension labels (`SelectionDimensions` in `src/features/editor-3d/scene/selection-dimensions.tsx`) use drei's `<Html>`, which mounts its DOM nodes outside React's tree (next to the canvas) and removes them on unmount. Mounting/unmounting them quickly as the selection changes may race with React removing the same nodes.
> - **Ideas to fix it**:
>   - Keep the labels always mounted and hide them instead of unmounting them when nothing is selected.
>   - Give `<Html>` an explicit `portal` container managed by React.
>   - Replace `<Html>` with labels rendered in the 3D scene (e.g. drei `<Text>`/`<Billboard>`), which don't touch the DOM.

## Problem

React DOM intermittently throws `NotFoundError: Failed to execute 'removeChild' on 'Node'` while committing an update after the selection changes. The editor keeps working, but the error pollutes the console and points to DOM nodes being removed twice or by the wrong owner.

**Suspected cause (not confirmed)**:

- `src/features/editor-3d/scene/scene-objects.tsx:48` mounts `<SelectionDimensions box={selectionBox} />` only while `selectionBox !== null`, so every change between "something selected" and "nothing selected" mounts or unmounts the whole label set.
- `SelectionDimensions` (`src/features/editor-3d/scene/selection-dimensions.tsx:13-53`) also conditionally renders up to three `DimensionLabel`s depending on which axes have a size (`size.x > 0`, etc., `:30-50`), so switching between flat objects (the measuring tape) and boxes mounts/unmounts individual labels too.
- Each `DimensionLabel` (`:65-77`) renders drei's `<Html>`, which creates its own DOM element, appends it next to the canvas (outside React's DOM tree) and renders its children into it with a separate React root; on unmount it removes that element itself. Rapid mount/unmount cycles (and the reloads in the repro) may race with React DOM removing the same nodes.

**Repro** (intermittent):

1. Add two boards.
2. Rapidly repeat: select board 1, select board 2, Esc, Ctrl/⌘ + A, Ctrl/⌘ + G, Ctrl/⌘ + Shift + G, Ctrl/⌘ + Z.
3. Reload the page several times and repeat.

Also seen once in a normal flow: group boards, duplicate, undo, ungroup, reload.

**Expected**: no errors in the console. **Actual**: occasionally `NotFoundError: Failed to execute 'removeChild' on 'Node'...`.

## Proposed approach

1. **Confirm the cause first.** Reproduce the error with the steps above and check the stack trace for drei `Html` / the `SelectionDimensions` subtree. Then temporarily stop rendering `SelectionDimensions` in `scene-objects.tsx` and run the same stress test: if the error disappears, the cause is confirmed. If the error persists or the stack points elsewhere, stop and report the findings in this task (Problem section) instead of applying the fix below; the task then gets re-specified (and possibly a plan).
2. **Fix (if confirmed)**: keep the labels mounted instead of mounting/unmounting them with the selection.
   - In `scene-objects.tsx`, always render `SelectionDimensions` and pass the possibly-null box (or a `visible` flag); in `selection-dimensions.tsx`, always render the three `DimensionLabel`s and hide the ones that shouldn't show (no selection, or zero size on that axis) instead of omitting them, e.g. via the `<Html>` wrapper's style (`display: "none"`) or drei's visibility props.
   - Keep the existing `// NOTE:` about the pixel offsets and flat objects, adjusted to the new hide-instead-of-skip behavior.
3. If step 2 doesn't remove the error, try giving `<Html>` an explicit `portal` container managed by React before considering the larger alternative below.

Rejected (for now):

- Replacing `<Html>` with in-scene labels (drei `<Text>`/`<Billboard>`): removes the DOM entirely but changes how the labels look and scale, which is a product decision (see Open questions) and a larger change.

## Acceptance criteria

- [ ] The developer recorded in this task whether the suspected cause was confirmed (and how) before the fix.
- [ ] Running the stress repro above (including several reloads) produces no `removeChild` / `NotFoundError` in the browser console.
- [ ] With one object selected, the dimension labels show its size on each axis with a non-zero size, at the same positions and offsets as before, and update live while dragging or resizing.
- [ ] With a flat object (measuring tape) selected, no label shows for its zero-size axis.
- [ ] With nothing selected (Esc), no dimension labels are visible.
- [ ] Selecting a group, multiple objects, grouping/ungrouping and undo/redo show the labels for the current selection box, as before.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

- If keeping the labels mounted (and the `portal` alternative) doesn't fix it, is it acceptable to replace the DOM labels with labels rendered in the 3D scene (drei `<Text>`/`<Billboard>`)? They would look different (font rendering, scaling with zoom, no pill background unless drawn) from the current labels.

## QA review
