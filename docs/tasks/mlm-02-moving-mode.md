# mlm-02: Moving mode to avoid accidental moves while exploring the scene

- **ID**: mlm-02
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-15
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-02-moving-mode
- **Plan**: `docs/plans/mlm-02-moving-mode.md`
- **Shipped**: https://github.com/diegofrayo/melamina-3d/pull/1 (T1-T3 in 92dd7a5, T4-T6 in cb3705e)

## Request

> when i select an object, i dont want to be able to move it automatically, i want to create a 'moving' mode, through a button in the editor panel and with the keyboard shortcut ('m' key). when this mode is enabled, i will be able to move the selected object in the scene. the purpose is to avoid undesired movements of the objects when I am exploring the scene

Answers to the clarifying questions:

1. **Default/persistence**: the mode is OFF by default. It stays on until the user turns it off (it does not turn off when deselecting or selecting another object).
2. **Resize**: when the mode is on, the user can't resize, only move.
3. **Multiple selection and groups**: when the mode is on, dragging moves all the selected objects/groups together, as today.
4. **Indicator**: the toolbar button shows an active state, and the 3D view shows a "move" cursor when hovering the selected object(s) while the mode is on.
5. **Button location**: in the editor panel toolbar, next to the box selection button.

Interpretation of answer 2 (recorded, not an open question):

- **Mode OFF** (default): dragging an object never moves it (the drag orbits the camera instead); a click still selects it; the resize handles are shown and work as today.
- **Mode ON**: dragging a selected object moves the selection as today; the resize handles are hidden, so the selection can't be resized from the 3D view.

## Problem

Today any left-button drag that starts on an object moves it:

- `SceneObjectNode` (`src/features/editor-3d/scene/scene-object-node.tsx:23,54`) always attaches `useMoveInteraction(object).handlePointerDown` to the object's group.
- `useMoveInteraction` (`src/features/editor-3d/interactions/move/use-move-interaction.ts:42-116`) selects the object on pointer down (line 54-56) and immediately calls `startDrag`, which disables the `OrbitControls` (`interactions/use-drag-interaction.ts:46`). Once the pointer travels 3 px (`DRAG_THRESHOLD_PX`), the selection moves.
- So when the user tries to orbit the camera and the press lands on an object, the object is moved instead (and also gets selected). There is no way to explore the scene with the mouse without risking moving things.
- The hover cursor is always `grab` (`scene-object-node.tsx:24`), suggesting objects are always draggable.
- The resize handles are always rendered for a single object or a group (`scene/scene-objects.tsx:34-37`).

## Proposed approach

Add a transient **moving mode** flag to the interaction store (not saved, not in the undo history), exposed only through `api/` (`editorCommands.setMovingModeActive` / `toggleMovingMode`, hook `useIsMovingModeActive`), toggled by a new toolbar button next to box selection and by the `M` key.

- Mode OFF: object pointer down no longer starts a drag nor stops anything, so `OrbitControls` orbit freely from an object. Selection (and Ctrl/⌘ + click toggle) happens on click, only when the pointer moved less than the drag threshold, so orbiting that starts on an object doesn't change the selection. Resize handles work as today.
- Mode ON: object pointer down behaves exactly as today (select if needed, drag the whole selection with snapping, Shift for vertical, Alt to disable snapping). `ResizeHandles` aren't rendered. Hovering a selected object shows the `move` cursor.
- The shortcuts list and the toolbar texts are updated in their `*.content.ts` files.

See the plan for the task breakdown.

Alternatives rejected:
- Keep selecting on pointer down in mode OFF: simpler, but orbiting that starts on an unselected object would select it, which is the kind of side effect the user wants to avoid while exploring.
- Require a modifier key (e.g. hold Space) to move: not what the user asked (a persistent mode with a button and `M`).
- Store the flag in `editor-store`: it's UI state, not scene data; `interaction-store` already holds similar transient modes (`isBoxSelectionActive`).

## Acceptance criteria

- [ ] On first load the moving mode is off and its toolbar button (next to the box selection button) is not pressed (`aria-pressed="false"`).
- [ ] Mode off: pressing on an object and dragging orbits the camera; the object doesn't move and the selection doesn't change. A click (no drag) on an object selects it (or its whole group); Ctrl/⌘ + click adds/removes it; double click still selects a single object of a group and starts renaming it; clicking empty space clears the selection.
- [ ] Mode off: the resize handles are shown for a selected object or group and resizing by dragging them works as today.
- [ ] Clicking the toolbar button or pressing `M` (without Ctrl/⌘, outside form fields) toggles the mode; the button shows the pressed style (`aria-pressed="true"`) while it is on. `M` while typing in an input does nothing.
- [ ] Mode on: dragging a selected object moves it, and with several objects or a group selected, moves all of them together, with the same snapping, Shift (vertical) and Alt (no snapping) behaviour as today; each drag is a single undo step.
- [ ] Mode on: no resize handles are shown in the 3D view.
- [ ] Mode on: hovering a selected object shows the `move` cursor; while dragging the cursor is `grabbing`.
- [ ] The mode stays on after clearing the selection, selecting other objects, undo/redo, and is not saved in the scene file nor in the undo history.
- [ ] Dragging on empty space orbits the camera in both modes; with box selection active, left drags draw the selection rectangle in both modes.
- [ ] The shortcuts list in the editor panel shows the `M` shortcut and says that dragging moves objects only in moving mode.
- [x] The editor panel only uses `editorCommands` / the new hook from `~/features/editor-3d`; all new user-facing text is in `*.content.ts` files.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

All resolved on 2026-10-15: the user accepted the planned default for each one.

1. **Arrow-key nudge**: arrows (and Shift + arrows) currently move the selection regardless of the mode. The plan keeps that (keyboard moves are deliberate, not accidental). **Resolved**: arrows move the selection in both modes.
2. **Size fields in the inspector**: "can't resize" is applied to the 3D resize handles only; the size inputs in the inspector keep working in both modes. **Resolved**: confirmed.
3. **Dragging an unselected object in mode on**: the plan keeps today's behaviour (pressing on an unselected object selects it and the drag moves it). Alternative: in mode on, only already selected objects can be dragged, and pressing on an unselected one just selects it. **Resolved**: keep today's behaviour (select and move).
4. **Cursor when the move cursor doesn't apply**: the plan shows the `pointer` cursor when hovering any object that can't be dragged (mode off, or unselected in mode on), replacing today's `grab`. **Resolved**: confirmed.
5. **Texts**: proposed Spanish texts are "Modo mover (M): arrastra los objetos seleccionados para moverlos" for the button tooltip, and in the shortcuts list `M` → "Activar / desactivar el modo mover", "Arrastrar (modo mover)" → "Mover". **Resolved**: use these texts.

## QA review

Round 1 (2026-10-15): PASS, see the plan's QA review section.
