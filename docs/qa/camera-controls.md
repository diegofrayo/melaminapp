# Camera controls

Manual test cases for the 3D editor camera (task `mlm-17`): drei `OrbitControls` in `src/features/editor-3d/scene/scene-environment.tsx`, values in `scene-environment.constants.ts` (`CAMERA_MAX_POLAR_ANGLE = Math.PI`, `CAMERA_ROTATE_SPEED = 0.5`, `CAMERA_DAMPING_FACTOR = 0.05`, `CAMERA_MAX_DISTANCE = 20`), zoom buttons in `scene/camera-zoom.ts`. Spec: `docs/specs/editor-interactions.md`. Axes from below: TC-axes-10 in `docs/qa/scene-axes.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, moving mode and box selection off, two wood sheets added from the object library (A at the origin resting on the floor, B moved up so it floats above the floor).

## TC-camera-controls-01: Orbit below the floor
- **Preconditions**: default.
- **Steps**:
  1. Drag on empty space upward (the camera goes down) and keep dragging past the moment the camera reaches the floor plane.
  2. Keep dragging until the camera is straight under the scene, looking up.
- **Expected**: The camera doesn't stop at the floor: it keeps going down and can reach the point straight under the scene, looking up at the bottom faces of A and B. The camera never flips or jumps, including at the bottom pole.
- **Automation notes**: get the controls through `setCameraControls`; assert `controls.maxPolarAngle === Math.PI`. Simulate pointer drags on the canvas (or call `controls.setPolarAngle` if available) and assert `controls.getPolarAngle()` can exceed `Math.PI / 2` and approach `Math.PI` (three clamps to `Math.PI - 1e-6`), and that `camera.position.y < 0` below the floor.

## TC-camera-controls-02: Orbit back above the floor and over the top pole
- **Preconditions**: camera under the floor (after TC-camera-controls-01).
- **Steps**:
  1. Drag downward to bring the camera back above the floor, slowly, so it crosses the floor plane.
  2. Keep dragging until the camera is straight above the scene (top pole), then drag sideways to spin around it.
  3. Repeat steps 1 and 2 quickly, and also while dragging diagonally.
- **Expected**: The camera crosses the floor plane smoothly in both directions without a jump. At the top and bottom poles it stops (doesn't go past them or turn the view upside down) and spinning sideways only rotates the view around the vertical axis.
- **Automation notes**: drive the polar angle across `Math.PI / 2` and to both limits; assert `camera.up` stays `(0, 1, 0)` and the camera position changes continuously (no frame-to-frame jump larger than a threshold).

## TC-camera-controls-03: Slower rotation
- **Preconditions**: default. Optionally, check out the commit before `dec1a47` to compare.
- **Steps**:
  1. Drag horizontally on empty space across half the width of the 3D view and note how much the scene turns.
  2. Do the same vertically.
- **Expected**: The same drag turns the camera about half as much as before mlm-17 (default rotate speed 1). The rotation feels controlled, not jumpy.
- **Automation notes**: assert `controls.rotateSpeed === 0.5`. With a fixed pointer delta, assert the azimuth change is half of what it is with `rotateSpeed = 1`.

## TC-camera-controls-04: Rotation eases to a stop (damping)
- **Preconditions**: default.
- **Steps**:
  1. Drag quickly on empty space and release the mouse while still moving.
  2. Drag slowly and release while not moving.
- **Expected**: In step 1 the camera keeps turning briefly after the release and slows down to a stop, instead of stopping abruptly. In step 2 it stops right away (no unwanted drift).
- **Automation notes**: assert `controls.enableDamping === true` and `controls.dampingFactor === 0.05`. After a simulated drag, advance a few frames and assert the azimuth keeps changing with decreasing deltas.

## TC-camera-controls-05: Zoom, pan and the maximum distance still work
- **Preconditions**: default.
- **Steps**:
  1. Zoom in and out with the mouse wheel, and with the zoom buttons.
  2. Right-drag to pan.
  3. Zoom out until the camera stops, with the wheel and with the zoom-out button.
  4. Repeat steps 1 to 3 with the camera under the floor.
- **Expected**: Zoom and pan work as before, also from below. The camera never goes farther than 20 m from the orbit target (TC-axes-09).
- **Automation notes**: as TC-axes-09, plus the same assertions with the polar angle above `Math.PI / 2`.

## TC-camera-controls-06: View cube faces, including the bottom
- **Preconditions**: default.
- **Steps**:
  1. Click the top, front, right, left and back faces of the view cube.
  2. Click the bottom face.
  3. From the bottom view, drag to orbit and then click the top face.
- **Expected**: Each click moves the camera to that view. The bottom face now moves the camera under the scene and it stays there (before mlm-17 the camera was pushed back to the floor plane), looking straight up at the bottom faces. Orbiting from there and going back to the top view works without flips.
- **Automation notes**: visual (Playwright screenshot after the view cube animation ends); assert `camera.position.y < 0` after the bottom-face click.

## TC-camera-controls-07: The scene seen from below
- **Preconditions**: default, plus a few shapes and rails resting on the floor.
- **Steps**:
  1. Orbit under the floor and look at the bottom faces of A, the shapes and the rails, near and at the maximum distance.
  2. Look at B (floating) from below.
- **Expected**: The bottom faces are solid, with no flickering lines (axes or grid) across them, and no shadow artifacts below the floor (the shadow floor and the grid are not drawn from below, or at least never flicker). Bottom faces look darker than the top ones (lit only by the hemisphere light), which is expected. The floor axes behave as in TC-axes-10.
- **Automation notes**: visual only (Playwright screenshots under the floor at 2, 10 and 20 m, comparing consecutive frames for flicker).

## TC-camera-controls-08: The scene seen from above is unchanged
- **Preconditions**: default.
- **Steps**:
  1. Look at the scene with the default camera, from the top view and from a low angle.
  2. Zoom out to the maximum distance at a low angle.
- **Expected**: Same look as before mlm-17: grid, object shadows on the floor, axes drawn on the floor and hidden by the objects. No new flicker between the axes and the grid.
- **Automation notes**: Playwright screenshot comparison against a baseline taken before mlm-17 at the default camera and the top view.

## TC-camera-controls-09: Object interactions work from below
- **Preconditions**: default, camera under the floor.
- **Steps**:
  1. Click A to select it, then drag one of its resize handles.
  2. Turn the moving mode on and drag A; then click B (this turns the mode off, since MLM-60), press `M` and drag B up and down.
  3. Right-click empty floor area to open the insert menu and add an object.
  4. Undo and redo.
- **Expected**: Selection, resize and move work from below as they do from above. The inserted object is placed on the floor at the pointer position. Undo/redo restore the expected states; the camera is not part of the history.
- **Automation notes**: assert object positions/sizes in the store after each action and after undo/redo.
