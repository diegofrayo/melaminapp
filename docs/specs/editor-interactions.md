# Editor interactions (3D view)

How the user selects, moves and resizes objects directly in the 3D view, and how those interactions coexist with the camera controls.

## Main files

All under `src/features/editor-3d/`:

- `interactions/use-drag-interaction.ts`: generic drag (`startDrag`). Disables the `OrbitControls` on pointer down and re-enables them on pointer up; the drag only starts after `DRAG_THRESHOLD_PX` (3 px, exported), wraps it in `beginTransaction()`/`endTransaction()` (one undo step per drag) and shows the `grabbing` cursor.
- `interactions/move/use-move-interaction.ts`: selection by click and moving by drag. Returns `handlePointerDown` and `handleClick`, wired in `scene/scene-object-node.tsx`.
- `interactions/resize/resize-handles.tsx`, `resize-handle.tsx`: resize handles for a single selected object or a selected group, rendered by `scene/scene-objects.tsx`.
- `interactions/box-selection/`: box (rectangle) selection mode.
- `interactions/snapping/`: snapping and its guides while moving.
- `interactions/insert-menu/`: the right-click menu (see below).
- `interactions/scene-raycast.ts`: shared raycasts from the pointer: `createPointerRaycaster`, `findObjectFaceHit` (closest face of a visible object, with its object id and axis normal, optionally ignoring some objects) and `findFloorHit` (point of Y = 0 under the pointer), all returning millimeters. Used by the right-click menu and the corner move.
- `interactions/ray-math.ts`: ray helpers in scene units (ray/plane, distance along an axis, `getClosestPointOnSegmentToRay`).
- `core/box-anchors.ts`: snap anchors of a box in millimeters (`getBoxCorners`, `getBoxEdges`, `getBoxEdgeMidpoints`, deduplicated so a flat measuring tape box has 2 corners and 1 edge) and `clampOffsetAboveFloor`. `getBoxVertices` + `BOX_EDGE_INDEXES` (fixed order) also draw `scene/selection-box.tsx`.
- `interactions/corner-move/` and `api/corner-move-commands.ts`: the corner move (work in progress, MLM-32): target finder (`find-corner-move-target.ts`, 15 px snap radius on screen) and its transient state (`cornerMove`, `hoveredSourceCorner` in `interaction-store`).
- `store/interaction-store.ts`: transient interaction state (`isBoxSelectionActive`, `isMovingModeActive`, `cornerMove`, snap guides…). Never saved nor in the undo history.
- `shortcuts/use-editor-shortcuts.ts` and `shortcuts/editor-shortcuts-list.content.ts`: keyboard shortcuts and the list shown in the editor panel.

## Moving mode

Objects can only be dragged around the 3D view while the **moving mode** is on, so the user can explore the scene without moving things by accident.

- **State**: `isMovingModeActive` in `interaction-store`, `false` on load. It's UI state: it isn't saved in the scene file nor in the undo history, and selection changes, undo/redo, clearing or importing the scene don't reset it. It stays on until the user turns it off (Esc doesn't) or turns box selection on.
- **API**: `editorCommands.setMovingModeActive(isActive)`, `editorCommands.toggleMovingMode()`, `editorQueries.isMovingModeActive()` and the hook `useIsMovingModeActive()` (exported from `~/features/editor-3d`).
- **Toggles**: the toolbar button right after the box selection one (`InteractionModeButtons` in `editor-toolbar/components/scene-actions.tsx`, `MOVE` icon, pressed style and `aria-pressed` while on) and the `M` key (without Ctrl/⌘, ignored while typing in a form field).
- **Exclusive with box selection**: the two modes are never on at the same time. `setMovingModeActive(true)` turns box selection off (and clears its rectangle), and `setBoxSelectionActive(true)` turns the moving mode off; turning a mode off leaves the other one as it was (off). The rule lives in `api/selection-commands.ts`, so the toolbar buttons, the `B`/`M` shortcuts and any other caller get it for free.

### Mode off (default)

- `handlePointerDown` returns before `stopPropagation()` and never calls `startDrag`, so a drag that starts on an object orbits the camera (the `OrbitControls` listen to DOM events on the canvas and are only blocked when `startDrag` disables them).
- Selection happens on **click** (`handleClick`): left button only, ignored when the pointer moved more than `DRAG_THRESHOLD_PX` (R3F's `event.delta`), so orbiting doesn't change the selection. It stops propagation so only the front-most object reacts; Ctrl/⌘ + click toggles the object, a plain click replaces the selection (selecting the object's whole group).
- Clicking empty space clears the selection (`onPointerMissed` in `scene/editor-canvas.tsx`, which R3F only fires for clicks, not drags).
- Resize handles are shown and work as before (they call `startDrag` themselves). They also stop the `click` event, so a click without dragging on a handle never reaches the object behind it and never changes the selection.
- Hover cursor: `pointer`.

### Mode on

- `handlePointerDown` behaves as before the mode existed: Ctrl/⌘ + press toggles the object; otherwise it selects the object if it isn't selected, then dragging moves the whole selection (single object, multiple objects or groups) on the floor plane, or up and down while holding Shift, snapping to nearby objects and a 10 mm grid unless Alt is pressed, never below the floor. Each drag is one undo step. Switching between floor and vertical mode, or a canvas resize mid-drag (selecting on pointer down opens the panel's properties column and narrows the canvas), re-anchors the drag at the current position so the object doesn't jump.
- `handleClick` does nothing (the pointer down already handled selection).
- Resize handles aren't rendered (`SceneObjects` hides them), so the selection can't be resized from the 3D view. The inspector's size inputs still work.
- Hover cursor: `move` over a selected object, `pointer` over an unselected one; `grabbing` while dragging.

### In both modes

- Double click selects a single object (even inside a group) and starts renaming it.
- Arrow keys (Shift: ×10) nudge the selection.
- Box selection captures left `pointerdown`/`click`/`dblclick` in the capture phase while active, so left drags draw the rectangle. That's why it's mutually exclusive with the moving mode: turning box selection on turns the moving mode off, and vice versa.
- Dragging on empty space orbits the camera; right drag pans.
- Camera controls (`scene/scene-environment.tsx`, values in `scene-environment.constants.ts`): drei `OrbitControls` with the full polar range (`CAMERA_MAX_POLAR_ANGLE = Math.PI`, so the camera can orbit below the floor), half-speed rotation (`CAMERA_ROTATE_SPEED`), damping (`CAMERA_DAMPING_FACTOR`) and a maximum distance (`CAMERA_MAX_DISTANCE`). Because the camera can look from below, the floor axes sit 1 mm above the floor (`scene-axes.tsx`) so they never coincide with the bottom faces of objects resting on it.

## Right-click menu

A right click without dragging (`use-insert-menu-trigger.ts`) stores `{ screenPoint, target }` in `interaction-store.insertMenu`, and `insert-menu.tsx` renders a controlled `Dropdown` anchored at that point. A right drag still pans and never opens it; the browser context menu never appears. Right clicks don't change the selection.

- **Selection actions** (`selection-menu-items.tsx`), on top, followed by a `Dropdown.Separator`. They act on the current selection wherever the click lands (selected or unselected object, floor, sky), mirror the editor panel's `SelectionActions`, call the same `editorCommands` (one undo step each) and close the menu:
  - `none`: no items and no separator (the menu is just the insert section).
  - `object` (a loose object, or one inside a group selected with a double click): Ocultar/Mostrar, Duplicar, Eliminar.
  - `group` (one whole group): Desagrupar, Ocultar/Mostrar, Duplicar, Eliminar.
  - `multiple` (any other set, including groups or parts of groups): Agrupar, Ocultar/Mostrar, Duplicar, Eliminar.
  - "Mostrar" replaces "Ocultar" when every selected object is hidden. "Eliminar" uses the `DANGER` item variant.
- **Insertar aquí**: one item per registered object type; it's added at the clicked point, or as from the objects library when the click has no target (the sky).
- Texts live in `insert-menu.content.ts`. The files and store field keep the `insert-menu` name for historical reasons.

## Cursors

- `SceneObjectNode` sets `document.body.style.cursor` in its own effect keyed on `[isHovered, hoverCursor]` and resets it to `auto` when the pointer leaves. drei's `useCursor` isn't used because it only reacts to the hover flag, not to cursor changes, and the cursor must switch between `pointer` and `move` without moving the mouse when `M` is pressed or the selection changes.
- `startDrag` remembers the cursor it had when the drag started and, at the end, restores it only if the cursor is still `grabbing`. So after a drag the hover cursor (`move`, or a resize handle's cursor) comes back if the pointer is still over the same thing; if something else changed the cursor during the drag (e.g. the pointer left the object), that one is kept.

## Extending

- A new interaction mode follows the same pattern: a transient flag in `interaction-store`, commands/queries/hook in `api/`, a branch inside the existing handlers (hooks can't be conditional), a toolbar toggle and a shortcut, with texts in the `*.content.ts` files.
- New drags should go through `startDrag` so they get the threshold, the camera blocking, the transaction and the cursor handling for free.
