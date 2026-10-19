# Scene axes

Manual test cases for the X, Y and Z axis lines drawn in the 3D editor (`src/features/editor-3d/scene/scene-axes.tsx`).
Colors follow the user's mapping, not the Three.js convention: X red, Y blue, Z green.

## TC-axes-01: Axes are visible through the origin with the right colors
- **Preconditions**: signed out, new project (empty scene).
- **Steps**:
  1. Open `/` (you are redirected to `/project/<uuid>`).
  2. Look at the 3D view with the default camera.
  3. Click the top face of the view cube, then the front face, then the right face.
- **Expected**: A red horizontal line (X) and a green horizontal line (Z) lie on the floor and cross at the origin. A blue vertical line (Y) rises from the same point. From the top view the red line runs left to right and the green line runs top to bottom. From the front view the blue line is vertical and the red line is horizontal. The Y line does not go below the floor.
- **Automation notes**: render `SceneAxes` in an R3F test renderer; assert three `Line2` children with a white material color, `toneMapped === false` and vertex colors `#ef4444`, `#3b82f6`, `#22c55e` up to 5 m from the origin that reach the background color `#f4f4f5` at the ends. The X points are at `x = -20, -5, 5, 20` with `y = 0.001, z = 0`, the Z points at `z = -20, -5, 5, 20` with `x = 0, y = 0.001` (1 mm above the floor since mlm-17, so they never coincide with the bottom faces of objects resting on the floor), and the Y points at `y = 0, 5, 20` with `x = z = 0`.

## TC-axes-02: No flickering with the grid or the shadow floor
- **Preconditions**: empty scene.
- **Steps**:
  1. Orbit the camera to a low angle, almost parallel to the floor.
  2. Zoom out slowly with the mouse wheel until the camera stops at the maximum distance (20 m from the orbit target), then zoom back in. Repeat with the zoom-out button.
  3. Pan so the origin is near the edge of the view and repeat the orbit.
- **Expected**: The camera can't zoom out beyond 20 m from the target, with the wheel or the button. The red and green lines stay solid at every zoom level up to that maximum and at every angle. No dashes, no flicker, and the grid lines are never drawn on top of them. At the maximum distance the ends of the red, green and blue lines fade into the background gradually (no hard edge), together with the grid.
- **Automation notes**: visual only. Use a screenshot comparison (Playwright) at fixed camera positions, e.g. distances of 2, 10 and 20 m at a 5 degree elevation.

## TC-axes-03: Objects hide the axes
- **Preconditions**: empty scene.
- **Steps**:
  1. Add a wood sheet from the object library and leave it at the origin.
  2. Orbit around it.
  3. Move the sheet up (Y) so it floats above the floor and look at it from the side.
- **Expected**: The parts of the axes that are inside or behind the sheet are hidden by it. The blue line is hidden inside the sheet and visible above it. When the sheet floats, the red and green lines are visible under it.
- **Automation notes**: visual only (screenshot comparison).

## TC-axes-04: Click selection and click on empty space ignore the axes
- **Preconditions**: a scene with one wood sheet placed away from the origin, nothing selected.
- **Steps**:
  1. Click on the sheet. It is selected.
  2. Click exactly on the red line, away from any object.
  3. Select the sheet again, then click exactly on the blue line.
  4. Place the sheet so the blue line passes in front of it in the view, then click on the sheet where the blue line crosses it.
- **Expected**: Step 2 and 3 clear the selection (same as clicking empty space). Step 4 selects the sheet: the line never blocks the click.
- **Automation notes**: mock pointer events on the canvas; assert `editorQueries` selection is empty after clicking on line pixels and contains the sheet id in step 4.

## TC-axes-05: Box selection, move and resize drags are not affected
- **Preconditions**: a scene with two wood sheets on both sides of the origin.
- **Steps**:
  1. Start a box selection on top of the red line and drag over both sheets.
  2. Drag one sheet across the origin so the pointer passes over the axes.
  3. Drag a resize handle of the sheet over the green line.
  4. Undo (Ctrl/Cmd+Z) twice and redo once.
- **Expected**: The box selection starts and selects both sheets. The move and resize follow the pointer smoothly, snapping works as usual and no guide snaps to the axes. Undo/redo restores the expected states; the axes are not part of the scene data and never change.
- **Automation notes**: assert object positions/sizes in the store after each drag and after undo/redo; assert the scene JSON export has no axis entries.

## TC-axes-06: Insert menu raycast ignores the axes
- **Preconditions**: a scene with one wood sheet away from the origin.
- **Steps**:
  1. Open the insert menu with the pointer exactly over the red line near the origin.
  2. Insert a wood sheet.
  3. Open the insert menu over the top face of the existing sheet where the blue line crosses it in the view, and insert another object.
- **Expected**: In step 2 the new object is placed on the floor at the pointer position. In step 3 it is placed on the existing sheet's face, not on the line.
- **Automation notes**: `raycaster.intersectObjects(scene.children, true)` in `use-insert-menu-trigger.ts` must return no hit whose object is a `Line2`; assert the inserted object's position.

## TC-axes-07: Axes are not saved or exported
- **Preconditions**: signed in, existing cloud project.
- **Steps**:
  1. Add an object, wait for the local draft autosave, then save to the cloud.
  2. Export the scene JSON and reload the page.
- **Expected**: The exported JSON and the draft contain only user objects. After reload the axes are still shown (they are part of the environment, not the scene).
- **Automation notes**: mock `dataClient.sceneDrafts` and `dataClient.cloudProjects`; assert the saved payload has no axis entries.

## TC-axes-08: Axis ends blend exactly into the background (regression for mlm-01)
- **Preconditions**: signed out, new project (empty scene).
- **Steps**:
  1. Click the top face of the view cube, then zoom out with the mouse wheel until the camera stops (20 m from the orbit target).
  2. Look at the four ends of the red and green lines, 20 m from the origin.
  3. Orbit to a low angle (almost parallel to the floor), still at the maximum distance, and look at the far end of the line that points away from the camera, and at both ends of the line that crosses the view.
  4. Zoom back in to the default distance and look at the lines near the origin.
- **Expected**: In steps 2 and 3 each line goes smoothly from its color into the background (`#f4f4f5`). No light-gray stub, no visible end point, no line color left where the grid has already faded. In step 4 the three lines show their full colors (`#ef4444` red, `#3b82f6` blue, `#22c55e` green) and the red and green lines look like they lie on the floor.
- **Automation notes**: render `SceneAxes` and assert each `Line2` material has `toneMapped === false` and `vertexColors === true` (the canvas uses ACES tone mapping by default, but the solid background is not tone-mapped, so a tone-mapped end color never matches it). For a visual check, take a Playwright screenshot at the maximum distance from the top and at a 5 degree elevation, and assert that the pixel at a line's end equals the background pixel next to it (tolerance of 1-2 levels per channel).

## TC-axes-09: Zoom limit with the wheel and the zoom buttons
- **Preconditions**: empty scene, default camera.
- **Steps**:
  1. Press the zoom-out button repeatedly (at least 20 times).
  2. Scroll the mouse wheel to zoom out further.
  3. Pan the view (right-drag) far away from the origin and repeat steps 1 and 2.
  4. Press the zoom-in button once, then scroll to zoom in.
- **Expected**: In steps 1 to 3 the camera stops at 20 m from the orbit target and doesn't move any farther, wherever the target is. In step 4 zooming in works right away (no dead zone left from the extra zoom-out input).
- **Automation notes**: get the `OrbitControls` instance (through `setCameraControls`) and call `zoomCamera("out")` in a loop; assert `controls.getDistance() <= 20` (with a small tolerance), then call `zoomCamera("in")` once and assert the distance went down.

## TC-axes-10: Axes seen from below the floor (regression for mlm-17)
- **Preconditions**: signed out, new project, one wood sheet added from the object library and left at the origin (resting on the floor, so its bottom face is at y = 0 and the red and green lines pass under it).
- **Steps**:
  1. Orbit the camera down past the floor until you look up at the bottom face of the sheet.
  2. Orbit slowly around under the sheet, then zoom out with the mouse wheel until the camera stops (20 m) and zoom back in.
  3. Click the bottom face of the view cube.
  4. Orbit back above the floor and look at the sheet and the axes from a low angle and from the top (view cube top face).
- **Expected**: In steps 1 to 3 the bottom face of the sheet is solid: the red and green lines are hidden where the sheet covers them and visible outside it, with no flickering, dashed or striped line segments across the face at any zoom level. In step 4 the axes look like they lie on the floor, exactly as before (no visible gap under them, no flicker with the grid at the maximum distance), and they are hidden inside the sheet.
- **Automation notes**: assert the `Line2` X and Z points have `y === HORIZONTAL_AXIS_HEIGHT` (0.001) and that it is above 0 (the bottom face height of a resting object) and above the grid (-0.001). Visual part: Playwright screenshots with the camera below the floor (e.g. polar angle 170 degrees) at 2, 10 and 20 m, comparing two consecutive frames to detect flicker.
