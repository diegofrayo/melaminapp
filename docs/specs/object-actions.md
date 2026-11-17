# Object actions

Behaviors a wood sheet or a group gets in the viewer (`/viewer/[projectId]`, `scene-viewer.md`): a marker on it that, when clicked, opens it like a door or a drawer, and closes it again on the next click. Added in `MLM-79`. They're configured in the editor panel and change nothing in the editor's 3D view.

## Actions

| Action | Who can have it | Params | What it does in the viewer |
| --- | --- | --- | --- |
| "Abrir puerta" (`open-door`) | a wood sheet or a group | `direction`: `left`, `right`, `top`, `bottom` ("Desde la izquierda/derecha/arriba/abajo") | turns 90° around the front edge of the hinge side, swinging out toward its front |
| "Abrir cajón" (`open-drawer`) | a group with at least one telescopic rail | none | slides out along the rail's length by the rail's width, toward the scene front |

Each object or group has at most one action. Types: `editor-3d/actions/scene-action.types.ts` (`SceneAction`, `null` for none).

## Main files

- `src/features/editor-3d/actions/`: the types, `scene-action.constants.ts` (`SCENE_ACTION_TYPES`, `DOOR_OPENING_DIRECTIONS`, default `left`), `parse-scene-action.ts` (parsers for the scene file) and `scene-action-motion.ts` (pure math: the motion of a sheet or a group, `hasTelescopicRail`).
- Data: `WoodSheetProps.action` (an `OpenDoorAction` or `null`) and `SceneGroup.action` (any `SceneAction` or `null`).
- Commands: wood sheets change it through `updateObjectProps(id, { action })`, groups through `setGroupAction(groupId, action)` (`api/group-commands.ts`). Both call `recordChange()`, so each change is an undo step.
- Panel: `editor-panel/components/scene-action-section.tsx` ("Acción" section, shown for a single wood sheet in `object-inspector.tsx` and for a group in `objects-inspector.tsx`) and `scene-action-mark.tsx` (the icon on the rows of the objects list).
- Viewer: `editor-3d/scene/viewer-object.tsx` (a sheet door), `viewer-action-group.tsx` (a group with an action) and `viewer-action-transform.tsx` (the animation and the marker), plus `viewer-markers-container.ts` (the DOM element the markers render in).

## Where it opens to

- **Sheet door**: in the sheet's own frame, before its rotation: the front is its local +z face, "left" is its local −x edge, "top" its +y edge. The scene rotation of the sheet turns the door with it, so a sheet rotated 180° opens with the hinge on the opposite world side.
- **Group door**: in the world frame, on the box of the group's visible objects: the front is its +z face (toward the initial camera), "left" its −x side.
- **Drawer**: along the world axis of the length (local x) of the group's first telescopic rail, toward its positive side (the initial camera is on the positive side of every axis), by that rail's `width`. The marker is on the face of the group's box in that direction.
- Every motion is an `ActionMotion` (`pivot`, `rotation`, `translation`, `markerPosition`, in millimeters and degrees in the parent's frame). `ViewerActionTransform` puts an outer group on the pivot and an inner one back by the pivot, and each frame sets the outer group to `progress × motion`, with `progress` eased from 0 (closed) to 1 (open) in 0.6 s.

## Invariants

- **The editor ignores actions**: `EditorCanvas` never reads them; only the panel shows them.
- **The open state isn't saved**: it lives in each `ViewerActionTransform` and every load starts closed. Nothing reaches the editor store or the history.
- **Inactive drawers**: a group with "Abrir cajón" whose rails were all deleted keeps the action. The panel shows a warning and the viewer shows no marker until a rail is added back. Hidden rails still count.
- **Nesting**: the objects of a group with an action are rendered inside its transform, so a sheet door inside a drawer moves with the drawer and still opens on its own.
- **Markers**: drei `Html` circles with a fixed screen size, always on top. Their pointer events stop at the marker, so clicking one doesn't select, clear the selection or orbit the camera. Hidden objects and groups whose objects are all hidden get no marker.
- **Markers share one container** (`MLM-80`): `ViewerCanvas` passes its wrapper box to every marker's `Html` as `portal`, through `ViewerMarkersContainerContext` (`scene/viewer-markers-container.ts`). Without it, `Html` renders in the element R3F connects its events to, which changes right after the first markers mount; `Html` then remounts its React root while React is rendering ("Attempted to synchronously unmount a root…" in the console), and that race could leave a marker empty. A new `Html` in the viewer should use the same container.
- **Saved and copied like any prop**: the scene file, drafts, cloud projects, copy/paste, duplicate and presets keep the action. Files without it load with `null`, so no new scene file version (`scene-file.md`).

## Extending it

A new action: add it to `SceneAction` and `SCENE_ACTION_TYPES`, parse it in `parse-scene-action.ts`, give it a label in `editor-panel.content.ts` (`sceneAction.types`), and build its `ActionMotion` in `scene-action-motion.ts`. If it isn't a rotation or a translation, extend `ActionMotion` and `applyMotion`.
