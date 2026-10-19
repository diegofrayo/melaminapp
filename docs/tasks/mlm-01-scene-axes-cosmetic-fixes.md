# mlm-01: Scene axes: fix flicker when zoomed out and fade out the line ends

- **ID**: mlm-01
- **Type**: bug
- **Status**: done
- **Created**: 2026-10-15
- **Source**: QA review of commit 0f51096
- **Size**: small
- **Ship**: main
- **Shipped**: ecdb92d, bc0fb06 (QA round 1 fix), 8f49b0b
- **Started**: 2026-10-19 11:29
- **Finished**: 2026-10-19 11:41
- **Duration**: 12m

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

1. **Limit the zoom-out distance.** Add `maxDistance={20}` (20 m) to `OrbitControls` in `scene-environment.tsx` (decided, see Decisions). The zoom buttons use `dollyOut` on the same controls, so they respect the limit too. This keeps the camera in the range where depth precision is good and where the grid and axes are still visible, which a furniture editor doesn't need to go beyond.
2. **Put the X and Z lines on the floor.** Set `HORIZONTAL_AXIS_HEIGHT` to `0`, so the red and green lines lie on the floor (y = 0), 1 mm above the grid (y = -0.001) and 0.5 mm above the invisible shadow floor (y = -0.0005), and look drawn on the floor at every zoom level. The `// NOTE:` above the constant explains these heights. The first fix (`ecdb92d`) raised the lines to 5 mm (`0.005`, a 6 mm gap to the grid) to stay above the depth precision at the maximum distance; the user then asked for them on the floor (`8f49b0b`), checked it in the browser and found any flicker with the grid negligible (not visible), so the 1 mm gap is accepted.
3. **Fade the line ends.** Draw each axis with vertex colors that go from the axis color near the origin to the scene background color (`#f4f4f5`, `scene-environment.tsx:13`) at the ends, using a few points per line so the fade is smooth (drei `Line` supports `vertexColors` with one color per point; set `color` to white so it doesn't tint them). Because the background is a solid color, this looks like a transparency fade without making the lines transparent, so they keep writing depth and are still hidden by objects (TC-axes-03). Keep the fade's end at or within the grid's `fadeDistance` (25 m), for example solid up to about 5 m and fully faded at 20–25 m. Apply the fade to all three lines, including the Y (blue) line, so they look consistent (decided, see Decisions). Move the shared background color to a constant if both files need it.

Alternatives considered:
- Camera-relative fade in a custom shader (`onBeforeCompile` on `LineMaterial`) to match the grid exactly: more accurate but more complex and fragile across drei/three updates.
- Real alpha fade (`transparent` + alpha per vertex): transparent lines are sorted with the transparent grid and need extra `renderOrder`/`depthWrite` tuning, and they reintroduce the flicker risk.
- `depthTest={false}` or a high `renderOrder` on the lines: removes the flicker, but the lines would show through objects and break TC-axes-03.
- Raising the camera `near` plane (for example to 0.05): improves depth precision everywhere but clips geometry when zooming in close to small parts.
- `logarithmicDepthBuffer` on the canvas: fixes precision globally, but drei's `Grid` shader may not support it, and it affects the whole scene.
- Only a larger offset without `maxDistance`: the flicker just moves further out, because zooming out has no limit.

## Acceptance criteria

- [x] In an empty project, orbiting almost parallel to the floor and zooming out with the mouse wheel and the zoom-out button, the camera stops at the maximum distance of 20 m from the target and can't zoom out further.
- [x] TC-axes-02 passes with the red and green lines on the floor (y = 0, 1 mm above the grid): at every zoom level up to the maximum, and at low angles, they stay solid, with no visible dashes, flicker or grid lines drawn over them. Checked by the user in the browser on 2026-10-19: any flicker is negligible and not visible.
- [ ] Zoomed out to the maximum distance, the ends of the red, green and blue lines fade into the background gradually; no line ends with a hard edge, and the lines are no longer visible past the area where the grid has faded.
- [ ] Near the origin (default camera and close zoom), the three lines keep their full colors (`#ef4444`, `#3b82f6`, `#22c55e`), and the red and green lines still look like they lie on the floor.
- [ ] TC-axes-01, TC-axes-03 and TC-axes-04 to TC-axes-07 in `docs/qa/scene-axes.md` still pass (objects still hide the axes; the axes still ignore clicks, box selection, drags and the insert menu, and aren't saved).
- [x] `docs/qa/scene-axes.md` is updated where the values changed (TC-axes-01 automation notes mention the `0.002` height) and TC-axes-02 mentions the maximum zoom distance.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Notes

- New `src/features/editor-3d/scene/scene-environment.constants.ts` holds `SCENE_BACKGROUND_COLOR` (`#f4f4f5`, shared by the background and the axes fade) and `CAMERA_MAX_DISTANCE` (20, used as `maxDistance` on `OrbitControls`).
- The axes are now 40 m long (±20 m) instead of 50 m, and the Y line 20 m tall instead of 25 m: each line is solid up to 5 m from the origin and blends linearly into the background color at 20 m, so nothing is drawn past the fade end. `HORIZONTAL_AXIS_HEIGHT` was raised to `0.005` in `ecdb92d` and later set to `0` (see the follow-up below).
- The fade uses three.js `Color` instances as vertex colors (so the sRGB hex values are converted to the linear working space correctly) with the material color set to white.
- QA round 1 fix: the `<Line>` now has `toneMapped={false}`. The canvas applies ACES tone mapping to materials but not to the background clear color, so the faded end color rendered as about `#dfdfdf` against the `#f4f4f5` background. Without tone mapping the ends match the background, and the colors near the origin are the exact hex values (`#ef4444`, `#3b82f6`, `#22c55e`) instead of their tone-mapped versions; the user should confirm in the browser that they like them. QA's minor issue 2 (fade measured from the origin, not the camera) is left as is, per the approved approach.
- Follow-up after QA round 2 (user request, `8f49b0b` on `main`): `HORIZONTAL_AXIS_HEIGHT` is now `0`, so the X and Z lines lie on the floor (y = 0), 1 mm above the grid (y = -0.001) and 0.5 mm above the shadow floor, instead of 5 mm above the floor. The user checked it in the browser and accepted it: any flicker with the grid is minimal and not visible, so the task stays done.
- The visual criteria (no flicker, gradual fade, full colors near the origin, lines still look like they lie on the floor) were not checked in a browser by the developer; only the zoom limit is verifiable from code. QA should check them manually (TC-axes-01 to TC-axes-03).

## Decisions

2026-10-19, answered by the user ("follow the suggestions"):

1. **Maximum zoom-out distance**: add the limit, `maxDistance` = 20 m on `OrbitControls` (well beyond any piece of furniture, and within the grid's 25 m fade).
2. **Fade on the Y (blue) line**: fade all three lines (X, Y and Z) for consistency.

## Open questions

## QA review

### Round 1: 2026-10-19: FAIL
- Commit reviewed: `ecdb92d` on `main`.
- Checks: build:ts ✅, lint ✅ (0 errors; the 10 warnings were already there, in files this change doesn't touch), build ✅
- Criteria: C1 (20 m zoom limit) ✅ · C2 (no flicker, TC-axes-02) ✅ by reasoning + 🖐 · C3 (gradual fade, no hard edge) ❌ · C4 (full colors near the origin, lines lie on the floor) 🖐 · C5 (TC-axes-01, 03-07 still pass) ✅ by code + 🖐 · C6 (QA doc updated) ✅ · C7 (build checks) ✅
- Notes on the criteria:
  - C1: `maxDistance={CAMERA_MAX_DISTANCE}` (`scene-environment.tsx:59`). The mouse wheel and three-stdlib's public `dollyOut()` (which `camera-zoom.ts:22` calls, and which runs `update()`) both clamp the camera to `[minDistance, maxDistance]` from the target. Nothing else in `src/` moves the camera.
  - C2: with near 0.01, far 100 and a 24-bit depth buffer, each depth step is about z² / (near · 2²⁴): 1.3 mm at 15 m, 2.4 mm at 20 m, 3.7 mm at 25 m. The farthest solid part of a line (5 m from the origin, seen from 20 m) is about 25 m away. Its gap to the grid along the view ray is 6 mm / sin(elevation), so at least 6 mm (looking straight down) and more at low angles. That is ≥ 1.6 depth steps at 25 m and ≥ 2.5 at 20 m, so no flicker is expected. Farther away (up to 40 m), the grid fragments are discarded once they pass its 25 m fade (`if (a <= 0.0) discard` in drei's Grid shader), so nothing is left to fight with.
  - Shortening the lines to ±20 m / 20 m is acceptable. Past the fade end a line would be background-colored, and drawing it would only hide the grid's center section lines (x = 0, z = 0) under it. The criteria don't require any length.
- Issues:
  1. **[major]** `src/features/editor-3d/scene/scene-axes.tsx:48-55`: the faded ends never reach the background color, so the lines still end with a visible edge. The `<Line>` material is tone-mapped: R3F's `Canvas` (no `flat` prop in `editor-canvas.tsx:38`) sets `ACESFilmicToneMapping`, `LineMaterial`'s fragment shader includes `<tonemapping_fragment>`, and `toneMapped` defaults to `true`. The background `<color attach="background">` is applied as the clear color, which three.js doesn't tone-map. So the end vertex color `#f4f4f5` comes out as about `#dfdfdf` on screen, against a `#f4f4f5` background. Repro: zoom out to the maximum distance at a low angle and look at the far end of the green line, or the ends of the red line, where the grid has already faded: a light gray line stops abruptly at 20 m. Expected: the line blends exactly into the background. Suggested fix: pass `toneMapped={false}` to the `<Line>`. drei forwards it to the material, so vertex colors go straight through the sRGB output conversion and the ends match the clear color. Side effect: near the origin the axes render with the exact hex colors (`#ef4444`, `#3b82f6`, `#22c55e`) instead of their tone-mapped versions (about `#ef4d47`, `#4c90df`, `#5bcb72`). That matches C4 literally; the user should confirm in the browser that they like it.
  2. **[minor]** `src/features/editor-3d/scene/scene-axes.tsx:12-13`: the fade is measured from the origin, but the grid's fade is measured from the camera (horizontal distance, 25 m). At the maximum distance and a low angle (camera about 20 m from the origin), the grid is gone 5 m past the origin on the far side, while the line there is still fully colored and only reaches the background at 20 m. So the far half of the line along the view direction stays visible past the area where the grid has faded (C3's second clause). This comes from the approved approach (the camera-relative shader fade was rejected) and it's squeezed near the horizon on screen, so it doesn't change the verdict. The user should judge it during the manual check (TC-axes-08).
- Manual checks still needed (browser): TC-axes-01 (lines still look like they lie on the floor at close zoom with the 5 mm lift; colors near the origin), TC-axes-02 (no flicker at low angles up to 20 m; also check whether the grid's z = 0 / x = 0 section line covers the lower edge of the line at far zoom: Line2 quad edges use the centerline depth), TC-axes-03 (objects still hide the axes), TC-axes-08 (the ends blend into the background, after the fix for issue 1).
- Out of scope (sent to backlog): none.

### Round 2: 2026-10-19: PASS
- Commit reviewed: `bc0fb06` on `main`.
- Checks: build:ts ✅, lint ✅ (0 errors; the same 10 warnings as before, none in files this change touches), build ✅
- Criteria: C1 (20 m zoom limit) ✅ · C2 (no flicker, TC-axes-02) ✅ by reasoning + 🖐 · C3 (gradual fade, no hard edge) ✅ by code + 🖐 · C4 (full colors near the origin, lines lie on the floor) ✅ by code (exact hex colors) + 🖐 · C5 (TC-axes-01, 03-07 still pass) ✅ by code + 🖐 · C6 (QA doc updated) ✅ · C7 (build checks) ✅
- Notes on the criteria:
  - Round 1 issue 1 is fixed: `scene-axes.tsx:56` passes `toneMapped={false}`. drei's `Line` spreads its remaining props onto both the `Line2` object and the `LineMaterial`, so `material.toneMapped` is `false` (on the `Line2` it is just an unused property). Color path at the line end: `new Color("#f4f4f5")` is stored in linear working space as the vertex color; with tone mapping off, `LineMaterial`'s `<tonemapping_fragment>` is a no-op and `<colorspace_fragment>` converts it back to sRGB, giving `#f4f4f5`. The `<color attach="background">` clear color is converted from the working space to sRGB the same way (unlit), so it is also `#f4f4f5`. The end vertex therefore matches the background exactly (within 8-bit rounding), and the interpolation between 5 m and 20 m ends on that value, so there is no visible edge. There is no post-processing (`EffectComposer`) in the canvas that could change this.
  - Near the origin the vertex colors now come out as the exact hex values `#ef4444`, `#3b82f6`, `#22c55e` (previously tone-mapped to about `#ef4d47`, `#4c90df`, `#5bcb72`), which matches C4 literally.
  - Nothing else changed: the other `<Line>` users (`selection-box.tsx`, `snap-guides.tsx`, `measuring-tape.tsx`) and the rest of the scene (meshes, grid, shadows) keep ACES tone mapping. Depth writing and raycasting of the axes are unchanged, so TC-axes-03 to TC-axes-07 are unaffected.
- Issues: none new. Round 1 issue 2 (**minor**, fade measured from the origin instead of the camera) is left as is on purpose, per the approved approach; the user judges it in TC-axes-08.
- Manual checks still needed (browser): TC-axes-01 (lines look like they lie on the floor at close zoom; the untone-mapped colors look right), TC-axes-02 (no flicker at low angles up to 20 m), TC-axes-03 (objects still hide the axes), TC-axes-08 (ends blend into the background; the far side at a low angle), TC-axes-09 (zoom limit).
- Out of scope (sent to backlog): none.
