# mlm-01: Scene axes: fix flicker when zoomed out and fade out the line ends

- **ID**: mlm-01
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-15
- **Source**: QA review of commit 0f51096
- **Size**: small
- **Ship**: main

## Problem

Commit 0f51096 added the X (red), Y (blue) and Z (green) axis lines in `src/features/editor-3d/scene/scene-axes.tsx`, rendered by `SceneAxes` from `src/features/editor-3d/scene/scene-environment.tsx:53`. QA found two cosmetic issues.

### 1. The X and Z lines can flicker with the grid when zoomed out

- `scene-axes.tsx:9` sets `HORIZONTAL_AXIS_HEIGHT = 0.002`, so the X and Z lines sit 2 mm above the floor and 3 mm above the `Grid`, which is at `position={[0, -0.001, 0]}` (`scene-environment.tsx:40`). The invisible shadow floor is at y = -0.0005 (`scene-environment.tsx:46`).
- The camera uses `near: 0.01` and `far: 100` (`editor-canvas.tsx:19`). With a near plane this close, depth precision degrades quickly with distance: at about 15–25 m from the camera it is roughly 1.5–2.4 mm, close to the 3 mm gap between the lines and the grid.
- `OrbitControls` (`scene-environment.tsx:55-60`) has no `maxDistance`, and the zoom buttons (`camera-zoom.ts`, `dollyIn`/`dollyOut`) don't limit it either, so the user can zoom out far enough to reach that range, and beyond.
- Result: at low viewing angles the grid can z-fight with the red and green lines (dashed or flickering lines, grid lines drawn over them).

**Repro** (also TC-axes-02 in `docs/qa/scene-axes.md`):
1. Open an empty project.
2. Orbit the camera until it is almost parallel to the floor.
3. Zoom out slowly to about 15–25 m from the origin.

**Expected**: the red and green lines stay solid. **Actual**: they may flicker or show dashes where the grid fights with them.

### 2. The lines end abruptly instead of fading like the grid

- `scene-axes.tsx:4-5` makes the X and Z lines 50 m long (±25 m) and the Y line 25 m tall, drawn in a solid color up to the end.
- The grid fades out with `fadeDistance={25}` (`scene-environment.tsx:38`). drei's `Grid` fades by the horizontal (XZ) distance from the camera, so it disappears smoothly.
- Result: when zoomed out, the lines keep going past the area where the grid has faded and then stop with a hard edge, which looks unfinished.

**Repro**:
1. Open an empty project.
2. Zoom out until the grid has faded at the edges of the view (about 20–30 m).

**Expected**: the lines fade into the background like the grid. **Actual**: they are fully opaque until they stop with a hard end.

## Proposed approach

All changes are in `scene-axes.tsx`, plus one prop in `scene-environment.tsx`.

1. **Limit the zoom-out distance.** Add `maxDistance` to `OrbitControls` in `scene-environment.tsx` (recommended: 20 m, see open questions). The zoom buttons use `dollyOut` on the same controls, so they respect the limit too. This keeps the camera in the range where depth precision is good and where the grid and axes are still visible, which a furniture editor doesn't need to go beyond.
2. **Increase the gap to the grid.** Raise `HORIZONTAL_AXIS_HEIGHT` to about 5 mm (`0.005`), so the gap to the grid (6 mm) is well above the depth precision at the maximum distance. Update the existing `// NOTE:` to explain the value in terms of the camera's near plane and `maxDistance`. Check visually that the lines still look like they lie on the floor at close zoom.
3. **Fade the line ends.** Draw each axis with vertex colors that go from the axis color near the origin to the scene background color (`#f4f4f5`, `scene-environment.tsx:13`) at the ends, using a few points per line so the fade is smooth (drei `Line` supports `vertexColors` with one color per point; set `color` to white so it doesn't tint them). Because the background is a solid color, this looks like a transparency fade without making the lines transparent, so they keep writing depth and are still hidden by objects (TC-axes-03). Keep the fade's end at or within the grid's `fadeDistance` (25 m), for example solid up to about 5 m and fully faded at 20–25 m. Apply it to the Y line too so all three look consistent. Move the shared background color to a constant if both files need it.

Alternatives considered:
- Camera-relative fade in a custom shader (`onBeforeCompile` on `LineMaterial`) to match the grid exactly: more accurate but more complex and fragile across drei/three updates.
- Real alpha fade (`transparent` + alpha per vertex): transparent lines are sorted with the transparent grid and need extra `renderOrder`/`depthWrite` tuning, and they reintroduce the flicker risk.
- `depthTest={false}` or a high `renderOrder` on the lines: removes the flicker, but the lines would show through objects and break TC-axes-03.
- Raising the camera `near` plane (for example to 0.05): improves depth precision everywhere but clips geometry when zooming in close to small parts.
- `logarithmicDepthBuffer` on the canvas: fixes precision globally, but drei's `Grid` shader may not support it, and it affects the whole scene.
- Only a larger offset without `maxDistance`: the flicker just moves further out, because zooming out has no limit.

## Acceptance criteria

- [ ] In an empty project, orbiting almost parallel to the floor and zooming out with the mouse wheel and the zoom-out button, the camera stops at the agreed maximum distance (20 m from the target unless the open question decides otherwise).
- [ ] TC-axes-02 passes: at every zoom level up to the maximum, and at low angles, the red and green lines stay solid, with no dashes, flicker or grid lines drawn over them.
- [ ] Zoomed out to the maximum distance, the ends of the red, green and blue lines fade into the background gradually; no line ends with a hard edge, and the lines are no longer visible past the area where the grid has faded.
- [ ] Near the origin (default camera and close zoom), the three lines keep their full colors (`#ef4444`, `#3b82f6`, `#22c55e`), and the red and green lines still look like they lie on the floor.
- [ ] TC-axes-01, TC-axes-03 and TC-axes-04 to TC-axes-07 in `docs/qa/scene-axes.md` still pass (objects still hide the axes; the axes still ignore clicks, box selection, drags and the insert menu, and aren't saved).
- [ ] `docs/qa/scene-axes.md` is updated where the values changed (TC-axes-01 automation notes mention the `0.002` height) and TC-axes-02 mentions the maximum zoom distance.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

1. **Maximum zoom-out distance**: is a limit OK, and what value? Recommended 20 m (well beyond any piece of furniture, and within the grid's 25 m fade). If the user doesn't want a limit, the fix for issue 1 has to rely on a larger offset only, and the flicker can still appear when zoomed out further.
2. **Fade on the Y (blue) line**: the recommendation fades all three lines for consistency. Confirm, or keep the blue line solid to its end.
