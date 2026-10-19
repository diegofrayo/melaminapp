# mlm-12: Avoid re-uploading the wood grain texture on every face transform change

- **ID**: mlm-12
- **Type**: improvement
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/3 (`docs/tasks/mlm-11-wood-sheet-textures.md`)
- **Size**: small
- **Ship**: main
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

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
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## QA review
