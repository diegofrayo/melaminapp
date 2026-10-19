# mlm-12: Avoid re-uploading the wood grain texture on every face transform change

- **ID**: mlm-12
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/3 (`docs/tasks/mlm-11-wood-sheet-textures.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: c433163 (main)
- **Started**: 2026-10-19 17:00
- **Finished**: 2026-10-19 17:07
- **Duration**: 7m

## Request

Out-of-scope finding from the QA review of mlm-11:

> Perf — `src/features/editor-3d/objects/wood-sheet/wood-sheet.textured.tsx:755-762` and `:792-803`: every change to a face's repeat/rotation creates a new texture clone; `Texture.copy` plus explicit `needsUpdate = true` bump the shared `Source` version, re-uploading the 1024² image + mipmaps to the GPU. Happens per textured face on every frame of a resize drag, and per face per sheet on load. Repro: scene with many wood sheets, some with textured edges; drag a resize handle and watch frame drops in the Performance panel. Possible fix: keep one clone per face and only update `repeat`/`rotation` (no `needsUpdate`), or share one texture and handle scale in UVs.

## Problem

The code was introduced by mlm-11 and lives on branch `feat/mlm-11-wood-sheet-textures` (PR #3), not yet on `main`. Start this task once mlm-11 is merged. QA's line numbers come from the PR diff; in the file they are:

- `SheetFaceMaterial` in `src/features/editor-3d/objects/wood-sheet/wood-sheet.textured.tsx:102-142`: the `useMemo` `createFaceTexture` (`:116-123`) depends on `repeatX`, `repeatY` and `rotation`. These come from `getFaceTextureTransform()` (`wood-sheet.texture.ts:29-45`) and change whenever the sheet's width, height or thickness changes, so each change creates a new texture. The previous one is disposed in the `disposeFaceTexture` effect (`:126-133`).
- `createGrainTexture` (`:153-165`) calls `texture.clone()`, which copies the shared `Source`. Setting `faceTexture.needsUpdate = true` (`:162`) increments the version of that shared `Source`, so three.js uploads the 1024² image and its mipmaps to the GPU again.

During a resize drag the props change on every frame, so every textured face of the sheet re-uploads the image on every frame. On load, every face of every sheet does it once. Each upload is for the same image.

**Repro**: create a scene with many wood sheets, some with textured edges. Record in the browser's Performance panel while dragging a resize handle of a textured sheet. Frames drop and texture uploads (`texImage2D`) show up on every frame.

## Proposed approach

Keep one clone per face for the life of the material. Create it once, when the face becomes textured: memo on `isTextured` and `texture` only, set `colorSpace`, `wrapS`/`wrapT`, `center` and `needsUpdate` once. When `repeatX`, `repeatY` or `rotation` change, update `repeat` and `rotation` on the existing clone, without setting `needsUpdate`. The texture matrix is recomputed from `repeat`, `rotation` and `center` when rendering, so the image is not uploaded again. First check whether `needsUpdate` is needed on the clone at all, since the source image is already uploaded by the original texture.

Rejected:

- Sharing one texture across all faces and baking the tile scale into the geometry UVs: needs custom geometry per sheet, which is a bigger change than the problem calls for.

## Acceptance criteria

- [ ] In a scene with many wood sheets, some with textured edges, a Performance recording of a resize drag shows no texture upload (`texImage2D`) per frame, and the frame rate stays smooth.
- [ ] Changing width, height or thickness (inspector or resize handle) still re-tiles the grain correctly: one tile keeps measuring `WOOD_GRAIN_TILE_SIZE_MM` on every textured face.
- [ ] Changing the sheet's grain direction or an edge's grain direction still rotates the grain on the affected faces. Texturing or un-texturing an edge still adds or removes the grain on that edge.
- [ ] Deleting a sheet or un-texturing a face still disposes its texture clone: the texture count in `renderer.info.memory.textures` doesn't grow after repeated add/delete cycles.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- `SheetFaceMaterial` now memoizes the clone on `isTextured` and `texture` only, and a `useLayoutEffect` updates `repeat`/`rotation` in place (three.js recomputes the texture matrix from them in `refreshTransformUniform` on every render). The `disposeFaceTexture` effect is unchanged, so the clone is still disposed on unmount (sheet deleted, or the face remounted by its `plain`/`textured` key).
- `needsUpdate` is no longer set explicitly: `texture.clone()` already sets it (`Texture.copy` ends with `this.needsUpdate = true`), and that is required, since a texture with `version === 0` is never uploaded/bound. So creating a clone still bumps the shared `Source` version once, which re-uploads the image once per clone creation (load, texturing an edge), but no longer on size or grain direction changes.
- The in-place mutation goes through a small `setGrainTextureTransform` helper, because the React Compiler lint rule (`This value cannot be modified`) rejects mutating a `useMemo` result directly inside the component.
- Not verified in a browser: the Performance recording, the re-tiling/rotation checks and the `renderer.info.memory.textures` count are left for QA's manual pass.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors; 10 pre-existing warnings, none in the changed file), build ✅
- Criteria: T1 🖐 (manual; code reasoning passes) · T2 🖐 (manual; code reasoning passes) · T3 🖐 (manual; code reasoning passes) · T4 🖐 (manual; code reasoning passes) · T5 ✅
- Code review notes (three r186 sources checked):
  - T1: `repeat`/`rotation` are only read by `refreshTransformUniform` (`WebGLMaterials.js`), which calls `map.updateMatrix()` every render when `matrixAutoUpdate` is true, so the in-place update in `wood-sheet.textured.tsx:131-138` reaches the shader without touching `version`. The clone is recreated only when `isTextured`/`texture` change (`:118-125`), i.e. never during a resize. `Texture.copy` sets `needsUpdate = true` (`Texture.js:517`), so the explicit one was redundant; clones share the `Source` and the same cache key, so `WebGLTextures` uploads the image only when `source.version` changes (`WebGLTextures.js:914`), at most once per frame in which clones are created.
  - T2/T3: `getFaceTextureTransform` already returns the swapped repeat for a rotated face; the layout effect runs on commit, before R3F's next rAF frame, so there is no frame with a stale tile. Plain/textured switches still remount via the `plain`/`textured` key (`:77`), so `isTextured` is constant per instance.
  - T4: the `disposeFaceTexture` effect (`:140-147`) still disposes the clone on unmount; since the memo no longer changes on size changes, there are fewer create/dispose cycles than before.
  - The `setGrainTextureTransform` helper is a valid way to mutate an external three.js object from an effect under the React Compiler: nothing rendered by React depends on `repeat`/`rotation`, and the `map` identity is stable.
- Issues: none.
- Out of scope (sent to backlog): none.
- Manual checks: `docs/qa/wood-sheet-textures.md` TC-wood-sheet-textures-14 (Performance panel), -15 (re-tiling/rotation), -16 (`renderer.info.memory.textures`).
