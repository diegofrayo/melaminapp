# mlm-02: Moving mode to avoid accidental moves while exploring the scene

- **Task**: `docs/tasks/mlm-02-moving-mode.md`
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-15
- **Branch**: feat/mlm-02-moving-mode
- **Ship**: branch + PR

## Goal

Objects can only be dragged around the 3D view while a persistent **moving mode** is on. The mode is off by default and is toggled with a toolbar button (next to box selection) or the `M` key. With the mode off, the user can click to select and drag anywhere (including over objects) to orbit the camera without moving anything; the resize handles work as today. With the mode on, dragging moves the selection (single object, multiple objects or groups, as today) and the resize handles are hidden. A `move` cursor over the selected objects and the pressed toolbar button show that the mode is on.

## Context

- **Move**: `src/features/editor-3d/interactions/move/use-move-interaction.ts`. `handlePointerDown` (line 42) ignores non-left buttons, calls `event.stopPropagation()`, handles Ctrl/⌘ + click as a selection toggle, selects the object if it's not selected (`editorCommands.selectObject`), then calls `startDrag` with the snapping/move logic.
- **Generic drag**: `interactions/use-drag-interaction.ts`. `startDrag` disables the `OrbitControls` immediately on pointer down (line 46) and re-enables them on pointer up; the drag only starts after `DRAG_THRESHOLD_PX` (3 px), wraps the drag in `beginTransaction`/`endTransaction`, and sets the `grabbing` cursor on `document.body`.
- **Object node**: `scene/scene-object-node.tsx` attaches `handlePointerDown` from `useMoveInteraction` to every object and sets `useCursor(isHovered, "grab")`. It already receives `isSelected`. Double click selects a single object and starts renaming.
- **Resize**: `scene/scene-objects.tsx:34-37` renders `ResizeHandles` (`interactions/resize/resize-handles.tsx`, `resize-handle.tsx`) for a single selected object or a selected group.
- **Camera**: `OrbitControls` (`scene/scene-environment.tsx`) listen to DOM events on the canvas, so R3F's `event.stopPropagation()` doesn't stop them; only `startDrag` disabling them does. Hence, not calling `startDrag` is enough to let a drag that starts on an object orbit the camera.
- **Deselect**: `scene/editor-canvas.tsx` clears the selection in `onPointerMissed` (R3F only fires it for clicks, not drags).
- **Box selection** (`interactions/box-selection/use-box-selection.ts`) captures left `pointerdown`/`click`/`dblclick` on the container in the capture phase while active, so it takes precedence over objects in both modes. Its flag `isBoxSelectionActive` lives in `store/interaction-store.ts` and is exposed through `editorCommands.setBoxSelectionActive`/`toggleBoxSelection` (`api/selection-commands.ts:68-74`) and `useIsBoxSelectionActive` (`api/hooks.ts:40`, re-exported in `src/features/editor-3d/index.ts`). The moving mode follows the same pattern.
- **Shortcuts**: `shortcuts/use-editor-shortcuts.ts` (`b` toggles box selection at line 41; `m` is unused). Displayed list in `shortcuts/editor-shortcuts-list.content.ts` (key `editor-shortcuts-list`).
- **Toolbar**: `src/features/editor-panel/components/editor-toolbar.tsx`, `ToolbarButton` with `isPressed` (box selection at lines 149-154). Texts in `src/features/editor-panel/editor-panel.content.ts` (`toolbar.boxSelection`). Icons from `src/components/primitive/icon/icon-catalog/library-icons.ts` (lucide re-exports, e.g. `BOX_SELECTION`).

## Approach

1. A transient `isMovingModeActive: boolean` (default `false`) in `interaction-store`: UI state, never saved nor in the undo history, not reset by selection changes, undo/redo, clear scene or import.
2. Public API in `api/`: `editorCommands.setMovingModeActive(isActive: boolean): void`, `editorCommands.toggleMovingMode(): void`, and the hook `useIsMovingModeActive(): boolean`, re-exported from the feature's `index.ts`. The 3D code inside `editor-3d` reads it through `editorQueries.isMovingModeActive()` (or the hook) rather than the store where practical.
3. `useMoveInteraction` branches on the mode at pointer down:
   - **On**: today's behaviour, unchanged.
   - **Off**: do nothing on pointer down (no `stopPropagation`, no `startDrag`), so `OrbitControls` keep working. Select on click instead: an `onClick` handler that ignores clicks where the pointer moved more than the drag threshold (R3F's `event.delta`, in px, against `DRAG_THRESHOLD_PX` exported from `use-drag-interaction.ts`), and applies the Ctrl/⌘ toggle or the normal select. The click handler must `stopPropagation()` so only the front-most object reacts.
4. `SceneObjects` doesn't render `ResizeHandles` while the mode is on.
5. Cursor in `SceneObjectNode`: `move` when hovered, selected and mode on; `pointer` otherwise (see open question 4). `use-drag-interaction` keeps `grabbing` during drags.
6. `M` (no Ctrl/⌘, outside form fields) toggles the mode; the toolbar gets a toggle button next to box selection.

Alternatives rejected:
- Select on pointer down in mode off: orbiting that starts over an object would change the selection.
- Hide or disable the move logic by unmounting `useMoveInteraction`: hooks can't be conditional; a branch inside the handler is simpler.
- Put the flag in `editor-store`: it would be snapshotted by history and mixed with scene data.

## Out of scope

- Arrow-key nudging (unchanged, see open question 1).
- Inspector size/position inputs (unchanged, see open question 2).
- Esc doesn't turn the mode off (the user asked for it to stay on until turned off).
- Persisting the mode across page reloads.
- Rotation or any other interaction.

## Open questions

All resolved on 2026-10-15: the user accepted the planned default for each one.

1. **Arrow-key nudge**: keep it working in both modes (planned), or require the moving mode? **Resolved**: both modes.
2. **Inspector size fields**: keep them working in both modes (planned)? **Resolved**: yes.
3. **Dragging an unselected object in mode on**: planned to keep today's behaviour (selects it and moves it). Alternative: only already selected objects can be dragged. **Resolved**: keep today's behaviour.
4. **Cursor**: planned `pointer` over objects that can't be dragged (mode off, or unselected objects in mode on), replacing today's `grab`. **Resolved**: confirmed.
5. **Texts**: tooltip "Modo mover (M): arrastra los objetos seleccionados para moverlos"; shortcuts list `M` → "Activar / desactivar el modo mover" and "Arrastrar (modo mover)" → "Mover". **Resolved**: use these texts.

None of these block T1–T3; T4 and T5 implement the planned defaults and are easy to adjust.

## Tasks

### T1: Moving mode state and public API
- **Status**: done
- **Files**: `src/features/editor-3d/store/interaction-store.ts` (edit), `src/features/editor-3d/api/selection-commands.ts` (edit), `src/features/editor-3d/api/queries.ts` (edit), `src/features/editor-3d/api/hooks.ts` (edit), `src/features/editor-3d/index.ts` (edit)
- **Depends on**: none
- **Steps**:
  1. Add `isMovingModeActive: boolean` to `InteractionState` with a short comment (while active, dragging the selected objects moves them and the resize handles are hidden), default `false`.
  2. Add `setMovingModeActive(isActive: boolean): void` and `toggleMovingMode(): void` to `selectionCommands`, next to the box selection commands (or in a new `api/interaction-mode-commands.ts` spread into `editorCommands` if `selection-commands.ts` reads better without them).
  3. Add `isMovingModeActive(): boolean` to `editorQueries`.
  4. Add `useIsMovingModeActive(): boolean` to `api/hooks.ts` and re-export it from `src/features/editor-3d/index.ts`.
- **Acceptance criteria**:
  - [x] `editorCommands.toggleMovingMode`, `editorCommands.setMovingModeActive`, `editorQueries.isMovingModeActive` and `useIsMovingModeActive` exist with the signatures above, and the hook is importable from `~/features/editor-3d`.
  - [x] Toggling doesn't add an undo step nor mark the scene as changed (no autosave triggered).
  - [x] `pnpm build:ts` and `pnpm lint` pass.
- **Notes**: commands added to `selectionCommands` next to the box selection ones (no new file). Toggling only sets `interaction-store`, so no history entry and no scene change (autosave doesn't fire).

### T2: Gate move and resize on the mode
- **Status**: done
- **Files**: `src/features/editor-3d/interactions/move/use-move-interaction.ts` (edit), `src/features/editor-3d/interactions/use-drag-interaction.ts` (edit: export `DRAG_THRESHOLD_PX`), `src/features/editor-3d/scene/scene-object-node.tsx` (edit), `src/features/editor-3d/scene/scene-objects.tsx` (edit)
- **Depends on**: T1
- **Steps**:
  1. In `useMoveInteraction`, return a `handleClick` alongside `handlePointerDown`. `handlePointerDown` returns early (before `stopPropagation`) when the moving mode is off; otherwise unchanged. `handleClick` does nothing when the mode is on (the pointer down already handled selection); when off, it ignores non-left buttons and clicks with `event.delta > DRAG_THRESHOLD_PX`, calls `event.stopPropagation()`, then toggles with Ctrl/⌘ or selects (`editorCommands.selectObject`). Update the hook's header comment.
  2. Wire `onClick={handleClick}` in `SceneObjectNode`. Check that a double click still ends with a single object selected and renaming started (the clicks of a double click run the normal select first, then `handleDoubleClick`).
  3. In `SceneObjects`, read `useIsMovingModeActive()` and don't render `ResizeHandles` when it's on.
  4. Keep the file within the lint limits (300 lines / 150 per function); if `useMoveInteraction` grows too much, move the click handling into a small helper in the same folder.
- **Acceptance criteria**:
  - [ ] Mode off: a drag that starts on an object orbits the camera, the object doesn't move, the selection doesn't change, and no undo step is added.
  - [ ] Mode off: click selects the object (or its group), Ctrl/⌘ + click toggles it, double click selects one object of a group and starts renaming, clicking empty space clears the selection; clicking an object behind another selects only the front one.
  - [ ] Mode off: resize handles are shown and resizing works as today.
  - [ ] Mode on: dragging moves a single object, a multiple selection or a group exactly as before this change (snapping, Shift vertical, Alt no snap, floor limit, one undo step per drag); resize handles are not rendered.
  - [ ] With box selection active, left drags draw the rectangle in both modes.
- **Notes**: `onPointerMissed` (clears the selection) only fires for clicks with `delta <= 2`, so a mode-off orbit that ends on empty space doesn't clear the selection either. Also `use-drag-interaction.ts` now restores the cursor it had before the drag (when it's still `grabbing` at the end) instead of resetting it to `""`, so the hover cursor (`move`, or the resize cursors) comes back after a drag (needed for T3). Resize handles stop the `click` event too (`onClick` on the handle mesh, added after QA round 1), so in mode off a click without drag on a handle never reaches the object behind it and never changes the selection.

### T3: Cursor feedback in the 3D view
- **Status**: done
- **Files**: `src/features/editor-3d/scene/scene-object-node.tsx` (edit)
- **Depends on**: T2
- **Steps**:
  1. Replace `useCursor(isHovered, "grab")` with a cursor computed from `isHovered`, `isSelected` and `useIsMovingModeActive()`: `move` when hovered, selected and mode on; `pointer` when hovered otherwise.
  2. Make sure the cursor resets when the mode is toggled or the selection changes while hovering (the computed value changes, `useCursor` must react to it).
- **Acceptance criteria**:
  - [ ] Mode on: hovering a selected object (any object of a selected group or multiple selection) shows `move`; dragging shows `grabbing`; after the drag the cursor is `move` again if still hovering.
  - [ ] Mode off, or hovering an unselected object: the cursor is `pointer`; leaving the object restores the default cursor.
  - [ ] Pressing `M` while hovering a selected object switches the cursor between `pointer` and `move` without moving the mouse.
- **Notes**: drei's `useCursor` only reacts to `hovered`, not to the cursor value, so `SceneObjectNode` sets the cursor in its own effect keyed on `[isHovered, hoverCursor]` (resets to `auto` on leave, like `useCursor`).

### T4: `M` shortcut and shortcuts list
- **Status**: done
- **Files**: `src/features/editor-3d/shortcuts/use-editor-shortcuts.ts` (edit), `src/features/editor-3d/shortcuts/editor-shortcuts-list.content.ts` (edit)
- **Depends on**: T1
- **Steps**:
  1. In `handleKeyDown`, add a branch next to `b`: `!isModifierPressed && key === "m"` → `editorCommands.toggleMovingMode()`. It works with or without a selection and is ignored in form fields (already handled by `isTypingInFormField`).
  2. In the shortcuts list content: in "Ratón", change the "Arrastrar" → "Mover" and "Mayús + arrastrar" / "Alt + arrastrar" items so they say they apply in moving mode (e.g. "Arrastrar (modo mover)"), and make "Arrastrar un tirador" say it applies when the mode is off if needed; in "Teclado", add `M` → "Activar / desactivar el modo mover" next to `B`. Use the texts from open question 5 unless the user changed them.
- **Acceptance criteria**:
  - [ ] `M` toggles the mode (verify with the toolbar button state after T5); Ctrl/⌘ + M does nothing new; `M` typed in an input field doesn't toggle it.
  - [ ] The shortcuts panel lists `M` and the mouse items reflect that dragging moves objects only in moving mode.
- **Notes**: "Mayús + arrastrar" and "Alt + arrastrar" also got the "(modo mover)" suffix, and "Arrastrar un tirador" became "Arrastrar un tirador (sin modo mover)". `M` is placed between `B` and `H` in the "Teclado" list.

### T5: Toolbar toggle button
- **Status**: done
- **Files**: `src/features/editor-panel/components/editor-toolbar.tsx` (edit), `src/features/editor-panel/editor-panel.content.ts` (edit), `src/components/primitive/icon/icon-catalog/library-icons.ts` (edit: add a `MOVE` icon, e.g. lucide `Move`)
- **Depends on**: T1
- **Steps**:
  1. Add `toolbar.movingMode` to `editor-panel.content.ts` with the tooltip text (open question 5).
  2. Add the `MOVE` icon to the icon catalog (check how `IconName` is derived so the new name is typed).
  3. In `EditorToolbar`, read `useIsMovingModeActive()` from `~/features/editor-3d` and add a `ToolbarButton` right after the box selection button, inside the same separator group, with `isPressed`, the `MOVE` icon, the label and a `handleMovingModeClick` that calls `editorCommands.toggleMovingMode()`.
- **Acceptance criteria**:
  - [ ] The button appears right after the box selection button, with the move icon and the tooltip/`aria-label` text.
  - [ ] Clicking it toggles the mode; it has the pressed style and `aria-pressed="true"` while on, and follows the `M` shortcut too.
  - [x] `editor-toolbar.tsx` imports nothing from `editor-3d` internals (only `~/features/editor-3d`).
- **Notes**: adding the button pushed `EditorToolbar` over the 150-line function limit, so the box selection and moving mode buttons (with their hooks and handlers) moved to a small `InteractionModeButtons` component in the same file; the rendered markup and order are unchanged. The `MOVE` icon (lucide `MoveIcon`) was added to `src/components/primitive/icon/icon-catalog/library-icons.ts` as the plan says; that catalog is project-specific (it's edited per feature), but it lives under `src/components/primitive/`, so keep it in mind if the primitives get re-synced from `@diegofrayo-pkg`.

### T6: Documentation
- **Status**: done
- **Files**: `docs/specs/editor-interactions.md` (create, or edit if a spec covering the 3D interactions exists by then)
- **Depends on**: T2, T3, T4, T5
- **Steps**:
  1. Document the moving mode: default off, how to toggle it (button, `M`), what dragging does in each mode (orbit vs move), when selection happens (click without drag), resize handles only with the mode off, cursors, interaction with box selection, and that the flag is transient (`interaction-store`, not saved nor in history).
  2. Run `pnpm build:ts`, `pnpm lint` and `pnpm build`.
- **Acceptance criteria**:
  - [x] The spec describes both modes and the toggles, matching the implemented behaviour.
  - [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.
- **Notes**: created `docs/specs/editor-interactions.md` (first spec file). It also documents the cursor restore in `use-drag-interaction.ts` (from T2) and the `SceneObjectNode` cursor effect (from T3). Checks pass (`lint` reports only the 10 pre-existing warnings).

## QA review

### Round 1: 2026-10-15: PASS
- Checks: build:ts ✅, lint ✅ (0 errors, the 10 pre-existing warnings), build ✅
- Criteria (task): first load off ✅ (code) · mode off orbit/click selection ✅ (code) 🖐 · mode off resize 🖐 (see issue 1) · button/`M` toggle and form fields ✅ (code) 🖐 · mode on move/multi/group/snapping/undo ✅ (code, path unchanged) 🖐 · mode on no handles ✅ · cursors ✅ (code) 🖐 · persistence/not saved/not in history ✅ · empty space and box selection ✅ (code) 🖐 · shortcuts list ✅ · API boundary and content files ✅ · checks ✅
- Criteria (plan): T1 ✅ · T2 ✅ (code) 🖐 (manual, issue 1) · T3 ✅ (code) 🖐 · T4 ✅ · T5 ✅ (code) 🖐 · T6 ✅
- Issues:
  1. **[minor]** `src/features/editor-3d/interactions/resize/resize-handle.tsx:109-113` (with `src/features/editor-3d/interactions/move/use-move-interaction.ts:124-136`): in mode off, a click without drag on a resize handle isn't stopped by the handle (it only stops `pointerdown`; R3F dispatches `click` to every object hit on pointer down), so the object behind runs `handleClick` with "replace". Repro: double click a board inside a group (only that board selected, its handles shown), then click one of its handles without moving: the whole group gets selected and the handles jump to the group box. Same when another object is behind the outer half of a handle: that object gets selected. Before the change the selection didn't change. Expected: a click on a handle never changes the selection (e.g. an `onClick` on the handle mesh that calls `event.stopPropagation()`). The plan note for T2 assumed the selection stays the same for the handle's own object/group, which isn't true for a single group member.
- Developer fix (after round 1): issue 1 fixed. `ResizeHandle` now has an `onClick` on the handle mesh that calls `event.stopPropagation()`, so a click on a handle never changes the selection. T2 note and `docs/specs/editor-interactions.md` updated.
- Out of scope (sent to backlog): the moving mode and box selection persist across client-side project navigation (module-level store); Ctrl + click toggle on macOS may not fire `click` in mode off (manual check); cursor flips to `auto` mid-drag when the pointer leaves the object (pre-existing).

### Round 2: 2026-10-15: PASS
- Checks: build:ts ✅, lint ✅ (0 errors, the 10 pre-existing warnings), build ✅
- Criteria: T1 ✅ · T2 ✅ (code; round 1 issue 1 fixed) 🖐 · T3 ✅ (code) 🖐 · T4 ✅ · T5 ✅ (code) 🖐 · T6 ✅ (spec updated for the handle click)
- Issues: none. Round 1 issue 1 verified in 901aaa2: `resize-handle.tsx:102-104,121` adds an `onClick` on the handle mesh that calls `event.stopPropagation()`. R3F sorts hits by distance and the handle is in front of the object behind it, so the object's `handleClick` (`use-move-interaction.ts`) no longer runs; `onPointerMissed` doesn't fire either because the handle was hit. The resize drag path is unchanged and the handles aren't rendered in mode on, so mode on is unaffected. Manual regression: `docs/qa/moving-mode.md` TC-moving-mode-05 steps 5 and 6.
- Out of scope (sent to backlog): a double click on a resize handle still reaches the object behind it (`SceneObjectNode.handleDoubleClick`), selecting that single object and starting its rename (pre-existing, unrelated to the moving mode).
