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
- `interactions/scene-raycast.ts`: shared raycasts from the pointer: `createPointerRaycaster`, `findObjectFaceHit` (closest face of a visible object, with its object id and axis normal, optionally ignoring some objects) and `findFloorHit` (point of Y = 0 under the pointer), all returning millimeters. Used by the right-click menu, the corner move and the "Medir" tool.
- `interactions/ray-math.ts`: ray helpers in scene units (ray/plane, distance along an axis, `getClosestPointOnSegmentToRay`).
- `core/box-anchors.ts`: snap anchors of a box in millimeters (`getBoxCorners`, `getBoxEdges`, `getBoxEdgeMidpoints`, deduplicated so a flat measuring tape box has 2 corners and 1 edge) and `clampOffsetAboveFloor`. `getBoxVertices` + `BOX_EDGE_INDEXES` (fixed order) also draw `scene/selection-box.tsx`.
- `interactions/corner-move/` and `api/corner-move-commands.ts`: the corner move (see "Corner move" below).
- `interactions/point-snapping/`: `findPointerTarget` (the snapped point under the pointer, shared by the corner move and the "Medir" tool; its optional `emptySpaceFallback` says what counts over empty space: `{ type: "floor" }` by default (the corner move), `{ type: "none" }` (no point) or `{ type: "plane", plane }` (the point of that plane under the pointer, kind `"plane"`, y clamped at 0, `null` when the plane is missed, seen almost edge-on (the camera's view direction or the ray within 3° of it, e.g. the side view, where the camera is in or next to the plane) or hit more than 100 m away)); `findPointerPlanePoint` returns that plane point alone, ignoring the objects (the Medir tool's raw cursor point), `screen-distance.ts` and `POINT_SNAP_RADIUS_PX` (15 px).
- `interactions/measure/`, `api/measure-commands.ts`, `api/measure-utils.ts` and `core/measurement.ts`: the "Medir" tool (see "Medir tool" below).
- `objects/guide-line/`: the guide lines the tool creates (see "Guide lines" below).
- `store/interaction-store.ts`: transient interaction state (`isBoxSelectionActive`, `isMovingModeActive`, `cornerMove`, `isMeasureToolActive`, `measurePointer`, `measureAxis`, `measurement`, snap guides…). Never saved nor in the undo history.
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

### Corner move

With the moving mode on, a click on a corner of the selection and a click on a target move the whole selection so that corner lands exactly on the target. It's click, click (not press and drag): a press that turns into a drag still moves the selection as above, also when it starts on a corner.

1. **Source corner**: while the pointer is over a selected object, markers (`source-corner-markers.tsx`, square `points` of constant on-screen size drawn on top, ignored by raycasts) show the corners of its box and, when more than one object is selected (group or multi-selection), the corners of the box of the whole selection (`get-source-corner-candidates.ts`). The candidate within `CORNER_SNAP_RADIUS_PX` (15 px on screen) of the pointer is emphasized in orange. The hover is computed at canvas level (`find-hovered-source-corner.ts`, raycast of the closest face): over a selected object, that object; over empty space, a candidate of the previously hovered object or of the selection box still counts when it's within the radius, so corners on the outline (or a selection box corner in empty space) can be picked from outside; over an unselected object, nothing. Nothing is hovered while a button is pressed. Stored as `hoveredSourceCorner` (`{ objectId | null, corner | null }`).
2. **Pick**: a left press without Ctrl/⌘ on a hovered corner and a release within `DRAG_THRESHOLD_PX` calls `editorCommands.startCornerMove({ sourceCorner })` on **pointer up** (`use-source-corner-picker.ts`), before the `click` event, so R3F's `onPointerMissed` sees the corner move active and doesn't clear the selection. The markers disappear.
3. **Target** (`use-corner-move-controller.ts`, the shared `interactions/point-snapping/find-pointer-target.ts` `findPointerTarget`, with the moving objects as `excludeObjectIds`): every pointer move (and every Alt press/release) recomputes the target, by priority: unless Alt is held, the closest corner or edge midpoint of another visible object within 15 px on screen (a corner wins a tie), else the closest point of one of its edges within 15 px; else the point of the face of another object under the pointer; else the point of the floor (Y = 0) under the pointer (empty space). Only when the ray misses the floor too there is no target. The moving objects, hidden objects and guide lines are never targets; occluded anchors still are. Corners and midpoints are used exactly (they can have half millimeters); edge, face and floor points are rounded to millimeters only along their free axes, so they stay on the edge/face/floor.
4. **Preview** (`corner-move-preview.tsx`): an orange dashed outline of the selection box moved by `useCornerMoveOffset()` and a line from the source corner to the target, drawn on top. No candidate target is highlighted. Nothing without a target.
5. **Commit**: a left click (press and release within `DRAG_THRESHOLD_PX`, on the canvas) calls `completeCornerMove()`, which moves every selected object by the offset through `translateObjects` (one non-coalesced `recordChange()`: one undo step). It's handled on `click` on `window` (after R3F's handlers) so `onPointerMissed` still sees the corner move active (`editor-canvas.tsx` skips clearing the selection while it is). Only presses that start while the corner move is active count, so the picking click never commits. A left drag orbits the camera and doesn't commit.
6. **Floor clamp**: the offset is `target - sourceCorner`, with Y raised to `-box.min.y` when it would put the bottom of the selection below the floor (`clampOffsetAboveFloor`, like drag-to-move). The preview and the commit use the same `computeCornerMoveOffset`, so the ghost always shows where the selection ends up.
7. **Cancel**: Esc (first Esc, before leaving box selection or clearing the selection) or a right click (press and release within 4 px) call `cancelCornerMove()`: nothing moves, no history entry, the selection stays. The insert menu checks `isCornerMoveActive()` on press, so the cancelling right click never opens it. It's also cancelled when the selection changes, when the moving mode turns off (button or `M`) and when box selection turns on (`B`).
8. While active: object presses neither select nor drag (`useMoveInteraction` returns early), the container shows the `crosshair` cursor (its class wins over the hover cursor objects set on the body), and right drags still pan.

State: `cornerMove` (`{ objectIds, sourceCorner, target }`) and `hoveredSourceCorner` in `interaction-store`, never saved nor in the history. API: `editorCommands.setHoveredSourceCorner`/`startCornerMove`/`setCornerMoveTarget`/`cancelCornerMove`/`completeCornerMove`/`translateObjects`, `editorQueries.getHoveredSourceCorner`/`getCornerMove`/`isCornerMoveActive`/`getCornerMoveOffset`, hooks `useHoveredSourceCorner`, `useCornerMove`, `useIsCornerMoveActive`, `useCornerMoveOffset`. Geometry in `core/box-anchors.ts`; screen distances in `interactions/point-snapping/screen-distance.ts` and the 15 px radius `POINT_SNAP_RADIUS_PX` in `interactions/point-snapping/point-snapping.constants.ts` (shared with the "Medir" tool). Listeners are mounted by `CornerMoveController` inside the `Canvas` (`editor-canvas.tsx`); markers and preview are rendered by `scene/scene-objects.tsx`.

### In both modes

- Double click selects a single object (even inside a group) and starts renaming it.
- Arrow keys (Shift: ×10) nudge the selection.
- Box selection captures left `pointerdown`/`click`/`dblclick` in the capture phase while active, so left drags draw the rectangle. That's why it's mutually exclusive with the moving mode and the "Medir" tool (which captures left clicks): turning one of the three on turns the other two off.
- Dragging on empty space orbits the camera; right drag pans.
- Camera controls (`scene/scene-environment.tsx`, values in `scene-environment.constants.ts`): drei `OrbitControls` with the full polar range (`CAMERA_MAX_POLAR_ANGLE = Math.PI`, so the camera can orbit below the floor), half-speed rotation (`CAMERA_ROTATE_SPEED`), damping (`CAMERA_DAMPING_FACTOR`) and a maximum distance (`CAMERA_MAX_DISTANCE`). Because the camera can look from below, the floor axes sit 1 mm above the floor (`scene-axes.tsx`) so they never coincide with the bottom faces of objects resting on it.

## Medir tool

Measures a distance along X (width) or Y (height), never along Z nor diagonally, and leaves a guide line at its end.

- **On/off**: the Medir toggle in the top toolbar (`InteractionModeButtons`, `MEASURE_TOOL` icon (lucide `RulerDimensionLine`, also used by guide lines), pressed while on) or `L`. Turning it on turns box selection and the moving mode off (and cancels a corner move); turning either of them on turns it off and cancels the measurement in progress (`setMeasureToolActive`, `setBoxSelectionActive`, `setMovingModeActive`).
- **While on** (`use-measure-controller.ts`, mounted by `MeasureController` in `editor-canvas.tsx`): the canvas has the crosshair cursor; `use-move-interaction.ts` and the double click of `scene-object-node.tsx` ignore object clicks (they don't select, drag or rename); `onPointerMissed` keeps the selection; resize handles are hidden (`scene-objects.tsx`). Left drag still orbits and right drag pans.
- **Pointer** (`find-measure-pointer.ts` `findMeasurePointer`): every pointer move (and Alt press/release) stores `measurePointer` and `measureAxis`. Snap targets come from `findPointerTarget` with no excluded objects and fallback `none` (corners / edge midpoints / edges within 15 px, else face; hidden objects and guides are never targets). It never falls back to the floor over empty space.
  - **Before the first click**: the target's own point (its own Z); over empty space there's no marker and a click starts nothing (`startMeasurement` ignores a `null` pointer). `measureAxis` is `null`.
  - **During a measurement**: the raw cursor point is the point of the vertical X-Y plane through the start under the pointer (`findPointerPlanePoint`: normal +Z, Z = `start.z` taken exactly, y clamped at 0). The **axis** (`measureAxis`) is the dominant of |dx|/|dy| of that raw point minus the start (`getMeasurementAxis`, tie → X), never of the snapped point. With snapping, a snap target or face only gives the coordinate **along that axis**; the other coordinates are the start's (X/Z for a Y measurement, Y/Z for an X one), so a snap to a far or sideways corner/edge can neither flip the axis nor pull the line sideways or to another depth (a far corner at the same height gives that height at the start's X). Without a target, or with Alt (snapping fully off, faces included), the point is the raw cursor point on the plane. So the second point (marker, end, guide) is always in the start's X-Y plane.
  - **Plane seen almost edge-on** (the camera's view direction or the ray within 3° of it, e.g. the side view) or hit more than 100 m away: no raw point, so the previous behavior is kept: the target's point at the start's Z with `measureAxis = null` (the dominant axis of the pointer), and no point (nothing created on click) without a target.
  - Leaving the canvas clears the pointer, except during a measurement: the last point is kept so the direction survives moving to the bottom toolbar to type a distance. `startMeasurement`, `cancelMeasurement` and `completeMeasurement` reset `measureAxis`.
- **Flow**: a left click (press + `click` within `DRAG_THRESHOLD_PX`, listened on `window` like the corner move) without a measurement calls `startMeasurement()` (start = `measurePointer`); with one it calls `completeMeasurement()`. The tool stays on afterwards.
- **Math** (`core/measurement.ts` `computeMeasurement`, shared by the preview and the commit through `getMeasurementResult`): the axis is the given `measureAxis` (from the raw cursor) or, when it's `null`, the dominant of |dx| and |dy| of `pointer - start` (a tie goes to X; dz is ignored), the direction is toward the pointer, the distance is the typed one (`measurement.typedDistance`) or |delta| on that axis, and the end is the start moved by it. A downward Y measurement whose end would be below the floor (only with a typed distance) is clamped to y = 0, and the distance shown is the clamped one. The result also holds the `guide` to create, at the end and the start's Z (never the pointer's, even if a caller passes a pointer at another Z): an X measurement → a vertical guide (`axis: "y"`) at the end's X, from the floor up; a Y measurement → a horizontal guide (`axis: "x"`) at the end's height.
- **Preview** (`measure-preview.tsx`, rendered by `scene-objects.tsx`): sky-blue markers on the pointer point (and the start), and during a measurement a solid line start → end (along X or Y), a dashed preview of `result.guide` (drawn with `getGuideLineSegment`, like the guide itself) and a drei `Html` label `formatMeasurementDistance(distance)` (`400mm / 40cm`, `12,5mm / 1,25cm`) offset below-right of the pointer. All drawn on top, with `raycast` disabled and `pointer-events: none`.
- **Typed distance**: the bottom toolbar's input (`MeasureDistanceInput`) mounts focused with each measurement; a positive number (dot or comma decimals) becomes `typedDistance`, anything else `null` (back to the pointer distance). Enter completes, Esc cancels (the input handles them, since the global shortcuts ignore form fields; while it has the focus `B`/`M`/`L` are typed into it). A canvas click with a typed distance also completes at that distance.
- **Commit**: `completeMeasurement` does nothing without a measurement, without a pointer or with a distance of 0; otherwise `objectCommands.addGuideLine` adds `result.guide` (one `recordChange()`, one undo step, selection unchanged).
- **Cancel**: Esc (canvas or input) or a right click (press + release within `RIGHT_CLICK_MAX_DISTANCE_PX`) cancels the measurement in progress: no guide, no undo step, and the insert menu doesn't open (`use-insert-menu-trigger.ts` checks `getMeasurement()` on press). Without a measurement a right click opens the menu as usual. Esc order in `useEditorShortcuts`: corner move → measurement → turn Medir off → leave box selection → clear the selection.
- API: `editorCommands.setMeasureToolActive`/`toggleMeasureTool`/`setMeasurePointer(point, axis)`/`startMeasurement`/`setMeasurementTypedDistance`/`cancelMeasurement`/`completeMeasurement`, `editorQueries.isMeasureToolActive`/`getMeasurement`/`getMeasurePointer`/`getMeasureAxis`, hooks `useIsMeasureToolActive`, `useMeasurement`, `useMeasurePointer`, `useMeasurementResult`.

## Guide lines

`objects/guide-line/` is an object type (`guide-line`, props `{ axis: "x" | "y" }`, the axis the line runs along; default `"y"`; the object's `position` is a point of the line), created only by the Medir tool and listed in the objects list as "Guía N".

- **Position** (`guide-line.utils.ts` `getGuideLinePosition`, used by `addGuideLine` and `parseObjects`): vertical (`"y"`) guides always have `position.y = 0`; horizontal (`"x"`) guides keep their height, never below 0.
- **Rendering** (`guide-line.tsx`, segment from `getGuideLineSegment`, shared with the Medir preview): a dashed black drei `Line`; horizontal guides run 100 m each way along X (beyond the camera far plane, so they read as infinite) at their height, lifted 1 mm only when on the floor (z-fighting with the grid); vertical guides go 100 m up from the floor, never below it. Sky blue while selected, `raycast` disabled: it can't be picked in the 3D view and never blocks clicks on the floor or objects behind it. Its size is 0 on every axis.
- **Locked** (`ObjectDefinition.isGuide`, `isGuideObject`, `excludeGuideIds` in `api/utils.ts`): move, nudge, translate, corner move, props, resize, rotate, duplicate, group, copy and paste skip guides (no undo step when nothing is left). Rename, delete, hide/show and category moves work. They're left out of `getCreatableObjectDefinitions()` (add buttons, insert menu), `getObjectBoxes` (snapping, spawn placement), box selection, the selection box / dimensions / resize handles, and are never point-snapping targets. A single selected guide's inspector shows only its header and hide/show + delete.
- **Scene file**: `parseObjects` fills missing props with `createProps()` and drops objects for which `ObjectDefinition.isValidProps` returns `false` (a guide with `axis: "z"`, from before the X/Y rework, is dropped; no migration); imported guides lose their `groupId`, get `rotation` reset to 0 and their position normalized by `getGuideLinePosition`. No `SCENE_FILE_VERSION` bump: older parsers drop the unknown type.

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
