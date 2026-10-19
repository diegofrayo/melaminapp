# mlm-17: Orbit the camera below the floor, with slower and smoother rotation

- **ID**: mlm-17
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: small
- **Ship**: main
- **Shipped**: dec1a47 (commit on main)
- **Started**: 2026-10-19 15:22
- **Finished**: 2026-10-19 15:26
- **Duration**: 4m

## Request

> currently there is a limitation to rotate the camera in the Y axis, i think so, i can't see the objects from below
> Also, when i rotate the camera, i would like that the movement is slower, smoother

## Problem

The camera controls are the drei `<OrbitControls>` in `src/features/editor-3d/scene/scene-environment.tsx:56-62`:

- `maxPolarAngle={Math.PI / 2}` (`:60`) stops the camera at the floor plane (polar angle 90°), so it can never go below the floor and the bottom of the objects can't be seen.
- No `rotateSpeed` is set, so it uses the default (1), which feels fast. No `enableDamping`/`dampingFactor` is set either, so it relies on drei's defaults (drei turns damping on, with three's default `dampingFactor` of 0.05). Nothing in `src/` sets these values today.

What is rendered and could look different from below (same file and `scene-axes.tsx`):

- **Grid** (`scene-environment.tsx:36-44`): drei `Grid` at `y = -0.001`. drei renders it with `side = BackSide` by default, so depending on the plane's orientation it may be hidden or visible from below. Its lines are drawn by a shader that discards transparent pixels, so from below the lines would show over the bottom faces of objects resting on the floor (they're 1 mm above it). Check it by hand; either outcome is acceptable as long as it doesn't flicker.
- **Shadow floor** (`:45-53`): a `planeGeometry` with `shadowMaterial`, rotated to face up and with the default `FrontSide`, so it's culled from below. Expected: no shadows visible from below. Fine as is.
- **Axes** (`src/features/editor-3d/scene/scene-axes.tsx`): the X and Z lines lie exactly at `y = 0` (`HORIZONTAL_AXIS_HEIGHT`, `:17`), which is the same height as the bottom face of any object resting on the floor. From above they're hidden by the objects, but from below they are coplanar with the bottom faces and may z-fight with them or draw across them. The Y axis only goes up from the floor (`twoSided: false`), so from below it's hidden by the objects or seen going up behind them, which is fine.
- **Lighting**: both directional lights are above the floor (`:18-33`) and the hemisphere light's ground color is `#d4d4d8`, so bottom faces are lit only by the hemisphere ground color and look darker. Acceptable; no change needed.

## Proposed approach

In `src/features/editor-3d/scene/scene-environment.tsx`, on `<OrbitControls>`:

1. Allow orbiting below the floor: set `maxPolarAngle` to `Math.PI` (the full range; OrbitControls already clamps away from the exact poles) instead of `Math.PI / 2`. Leave `minPolarAngle` at its default (0).
2. Slow the rotation down: set `rotateSpeed` to about `0.5`.
3. Make the smoothing explicit: set `enableDamping` and a `dampingFactor` (start around `0.05`, tune by feel; a lower value glides longer after releasing the mouse). Damping in drei's `OrbitControls` is updated every frame by the component, so no extra `update()` call is needed.
4. Keep the three values as named constants with a short `// NOTE:` on why (`CAMERA_MAX_POLAR_ANGLE`, `CAMERA_ROTATE_SPEED`, `CAMERA_DAMPING_FACTOR`), next to `CAMERA_MAX_DISTANCE` in `src/features/editor-3d/scene/scene-environment.constants.ts` or at the top of `scene-environment.tsx`.
5. Check the scene from below (see the list in **Problem**). If the floor axes visibly z-fight with or draw across the bottom faces of objects resting on the floor, fix it in `scene-axes.tsx` with the smallest change that keeps them looking drawn on the floor from above (for example a polygon offset or a tiny height/depth tweak) and update the `HORIZONTAL_AXIS_HEIGHT` note; otherwise leave the axes alone. The grid and shadow floor need no change unless they flicker.

Rejected:

- Keeping a limit slightly below the floor (e.g. `Math.PI * 0.75`): the user wants to see objects from below; a partial limit would still block straight-up views.
- Swapping to drei `CameraControls`: much larger change (zoom buttons in `camera-zoom.ts` use `OrbitControls`' `dollyIn`/`dollyOut`) for no benefit here.

## Acceptance criteria

- [ ] In the editor, dragging to orbit the camera downward continues past the floor plane, and the camera can go all the way under the scene and look straight up at the bottom of the objects.
- [ ] Orbiting back up above the floor works normally; the camera doesn't flip or jump when crossing the floor plane or near the top/bottom poles.
- [ ] The same mouse drag rotates the camera noticeably less than before (about half), and after releasing the mouse the rotation eases to a stop instead of stopping abruptly.
- [ ] Zoom (mouse wheel and the zoom buttons), panning, the max zoom-out distance and the view cube (including clicking its bottom face) still work.
- [ ] Seen from below, objects resting on the floor show their bottom faces without flickering lines across them (axes or grid), and no shadow artifacts appear.
- [ ] Seen from above, the scene looks the same as before (grid, shadows, axes drawn on the floor).
- [x] The polar limit, rotate speed and damping factor are named constants, not inline numbers.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- `maxPolarAngle` is now `CAMERA_MAX_POLAR_ANGLE` (`Math.PI`), `rotateSpeed` is `CAMERA_ROTATE_SPEED` (0.5) and damping is explicit (`enableDamping` + `CAMERA_DAMPING_FACTOR` 0.05), all in `scene-environment.constants.ts`.
- Axes: the floor X and Z axes were exactly at y = 0, coplanar with the bottom faces of objects resting on the floor, so seen from below they would z-fight with them (polygon offset doesn't apply to lines). `HORIZONTAL_AXIS_HEIGHT` is now 0.001 (1 mm up): from below the bottom faces hide them, from above they still look drawn on the floor (still above the grid and the shadow floor). Please check by hand both views, and that the axes don't flicker with the grid from above at far zoom.
- Not verified in a browser by the developer (no visual check was possible): the behavior criteria (orbit below the floor, no flip at poles, feel of the rotation and damping, zoom/pan/view cube, grid from below) are left unticked for QA.
- The grid (y = -0.001) is between the camera and the bottom faces when looking from below, so its lines may show over the bottom faces; the task accepts that as long as it doesn't flicker.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors, 10 pre-existing warnings in vendored code), build ✅
- Criteria: C1 orbit below the floor ✅ by code + 🖐 · C2 no flip/jump at the floor or the poles ✅ by code + 🖐 · C3 half rotation and easing ✅ by code + 🖐 (feel) · C4 zoom/pan/max distance/view cube ✅ by code + 🖐 · C5 bottom faces without flicker from below 🖐 · C6 same look from above 🖐 · C7 named constants ✅ · C8 build checks ✅
- Notes on the criteria:
  - C1/C2: `maxPolarAngle={CAMERA_MAX_POLAR_ANGLE}` (`Math.PI`, `scene-environment.tsx:68`). three-stdlib's `OrbitControls.update()` clamps phi to `[minPolarAngle, maxPolarAngle]` and then calls `spherical.makeSafe()` (keeps phi in `[1e-6, PI - 1e-6]`), so the camera reaches the bottom pole without flipping; crossing the floor plane is a continuous change of phi. `Math.PI` is also the library default, so the prop is equivalent to removing the old limit.
  - C3: `rotateSpeed` 0.5 halves the angle per pixel. drei's `OrbitControls` already defaulted to `enableDamping` true with three's `dampingFactor` 0.05, so the easing is unchanged in practice, only made explicit. That matches the approach (the user should judge the feel; lowering the factor glides longer).
  - C4: zoom (`camera-zoom.ts` `dollyIn`/`dollyOut`), pan and `maxDistance` are untouched. The view cube's bottom face now leaves the camera below the floor instead of being clamped back to it.
  - Axes vs mlm-01: mlm-01's intent was that the X/Z lines look drawn on the floor (the user rejected the 5 mm lift and accepted a 1 mm gap to the grid). 1 mm up keeps that look (visually identical to y = 0) and doubles the gap to the grid (2 mm), so the from-above flicker margin improves; objects resting on the floor still hide the lines (they are 1 mm inside them). `docs/qa/scene-axes.md` TC-axes-01 automation notes updated to `y = 0.001`.
  - C5: drei's `Grid` uses `side = BackSide` with an `xzy` swizzle, so it is visible from above only and culled from below; the shadow floor (`FrontSide`, rotated to face up) is culled from below too. From below, the axes are 1 mm behind the bottom faces: at 24-bit depth with near 0.01, a depth step is about 0.15 mm at 5 m and 2.4 mm at 20 m, so looking straight up at the maximum distance the lines could still show a faint flicker through the bottom faces (same margin the user accepted for axes vs grid in mlm-01). Check it in TC-axes-10 step 2.
  - Other camera-dependent code works from below: `use-insert-menu-trigger.ts:92` intersects the floor plane from either side, and `ray-math.ts:43` (vertical drag plane) zeroes the camera direction's Y and falls back when looking straight up or down.
- Issues: none.
- Manual checks (browser): TC-camera-controls-01 to 09 in `docs/qa/camera-controls.md`, TC-axes-10 (and TC-axes-02/08 still pass) in `docs/qa/scene-axes.md`.
- Out of scope (sent to backlog): none.
