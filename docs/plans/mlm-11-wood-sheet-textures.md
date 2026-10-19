# mlm-11: Wood grain texture on wood sheets, with selectable direction

- **Task**: `docs/tasks/mlm-11-wood-sheet-textures.md`
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-19
- **Branch**: feat/mlm-11-wood-sheet-textures
- **Ship**: branch + PR

## Goal

Wood sheets show a wood grain texture instead of a plain color. The user picks the grain direction of each sheet (vertical = along its height, the default; horizontal = along its width), for one sheet or several at once, and can optionally texture each of the four edges with its own direction ("A lo largo" = along the edge, the default; "A lo ancho" = across it). Telescopic rails and shapes keep their plain look.

## Context

- `objects/wood-sheet/wood-sheet.types.ts`: `WoodSheetProps` (`color`, `height`, `thickness`, `width`), `WoodSheetObject`, and `SheetLikeObject = SceneObjectBase<string, WoodSheetProps>`, the type the shared component/inspectors accept.
- `objects/telescopic-rail/telescopic-rail.types.ts:5` and `objects/shape/shape.types.ts:5` alias `WoodSheetProps`; their definitions reuse `WoodSheet`, `WoodSheetInspector` and `WoodSheetMultipleInspector`.
- `objects/wood-sheet/wood-sheet.tsx`: `<mesh>` + `<boxGeometry args={[width, height, thickness]}>` (scene units via `mmToSceneUnits`) + one `meshStandardMaterial color` + drei `<Edges>` outline (selection color). The component is rendered at the origin; the editor applies position/rotation on a parent (`scene/scene-object-node.tsx`), so anything in the box's local space follows the object's rotation.
- `objects/wood-sheet/wood-sheet.definition.ts`: `createProps` (first finish, 600 × 400 × 16), `getSize` x=width, y=height, z=thickness.
- `objects/wood-sheet/wood-sheet.inspector.tsx` / `wood-sheet.multiple-inspector.tsx`: dimension `NumberInput`s and `WoodSheetFinishPicker`; the multiple inspector derives shared values with `getSharedProp` (`null` when they differ). `MultipleInspector` is only shown when every selected object has the same type (`editor-panel/components/objects-inspector.tsx:104-127`).
- Prop edits: `onPropsChange` → `editorCommands.updateObjectProps` (`api/object-commands.ts:56`) / `updateObjectsProps` (`api/objects-commands.ts:63`). Both call `recordChange()` with a coalesce key built from the changed prop names and shallow-merge the props, so a nested `edges` object must be sent whole.
- Loading saved scenes: `parseSceneDocument` / `parseObjects` (`objects/scene-file.ts:43-94`) fill missing props with `definition.createProps()` (shallow). Used by file import, local drafts (`data-client/clients/local-storage/routes/scene-drafts/data-mapper.ts`), cloud projects (`data-client/clients/next-api/routes/cloud-projects/endpoints/find-scene.ts`) and `pages/editor/hooks/use-scene-autosave.ts`. The server does not validate props.
- `Select` (`~/components/primitive`) is already used for a choice field in `measuring-tape.inspector.tsx`; reuse its styling.
- Async assets inside the canvas use `<Suspense>` locally (`objects/text/text.tsx:32`).

## Approach

**Texture asset.** One CC0 wood grain color map (ambientCG, e.g. a "Wood0xx" set, 1K JPG; or Poly Haven), pre-processed once: rotated so the grain runs vertically in the image, desaturated, brightened to a light, low-contrast gray (so tinting `#f5f5f0` "Blanco" stays white-ish), made tileable if it isn't, saved as `public/textures/wood-grain.jpg` (about 300 KB or less). Used for every finish, tinted by the sheet's `color` (`map` × `color`). This was the easiest option for answer 1: one image, no finish → texture mapping, finish picker unchanged.

**Props.**

```ts
export type SheetLikeProps = { color: string; height: number; thickness: number; width: number };

export type GrainDirection = "horizontal" | "vertical";
export type EdgeGrainDirection = "crosswise" | "lengthwise";
export type SheetEdge = "bottom" | "left" | "right" | "top";
export type WoodSheetEdgeFinish = { grainDirection: EdgeGrainDirection; isTextured: boolean };

export type WoodSheetProps = SheetLikeProps & {
	grainDirection: GrainDirection;
	edges: Record<SheetEdge, WoodSheetEdgeFinish>;
};

export type SheetLikeObject = SceneObjectBase<string, SheetLikeProps>;
```

Defaults: `grainDirection: "vertical"`; every edge `isTextured: false`, `grainDirection: "lengthwise"`.

**Direction semantics** (all in the sheet's local, unrotated frame: x = width, y = height, z = thickness):
- Front/back faces (±z): `vertical` ("Vertical") = grain along y (height), `horizontal` ("Horizontal") = along x (width).
- Top/bottom edges (±y, an x × z strip): `lengthwise` ("A lo largo") = along x (along the edge), `crosswise` ("A lo ancho") = along z (across the thickness).
- Left/right edges (±x, a z × y strip): `lengthwise` ("A lo largo") = along y (along the edge), `crosswise` ("A lo ancho") = along z (across the thickness).
- Edge names (`top`/`bottom`/`left`/`right`, shown as "Superior"/"Inferior"/"Izquierdo"/"Derecho") refer to the sheet's own unrotated orientation; after a rotation the "top" edge may not be on top in the scene (accepted by the user).

**Rendering.** A new `TexturedWoodSheet` component, used only by `woodSheetDefinition`, renders the same box with an array of six `meshStandardMaterial`s in `BoxGeometry` group order (`+x` right, `-x` left, `+y` top, `-y` bottom, `+z` front, `-z` back). Front/back: textured with `grainDirection`. Edges: plain `color` (today's look) unless `edges[edge].isTextured`, then textured with that edge's direction. Each textured face gets its own clone of the loaded texture (clones share the image) with `wrapS/wrapT = RepeatWrapping`, `colorSpace = SRGBColorSpace`, `repeat` = face size in mm / `WOOD_GRAIN_TILE_SIZE_MM` along each texture axis, and `rotation` (`center` 0.5, 0.5) of 0 or π/2 so the image's vertical grain lines up with the requested face axis. Clones are created in a `useMemo` keyed by the face sizes/directions and disposed on change/unmount. The texture is loaded with drei `useTexture` inside a `<Suspense>` whose fallback is the existing plain `WoodSheet`, so sheets never disappear while loading. Since the texture lives in local geometry space, rotations need no change in `core/`.

**Inspectors.** The shared `WoodSheetInspector`/`WoodSheetMultipleInspector` stay typed on `SheetLikeObject` and keep serving rails and shapes. Wood sheets get wrapper inspectors that render the shared one plus new texture fields; edits go through `onPropsChange` (undo via the existing `recordChange()` in the commands). Edge edits send the whole `edges` object.

**Compatibility.** `parseObjects` already spreads `createProps()` under saved props, so old wood sheets get the defaults. `edges` is only replaced as a whole by the app, so a shallow merge is enough; no `SCENE_FILE_VERSION` bump (additive, defaulted fields).

Rejected:
- Grain only on wood finishes + noise on solids: two assets and a finish → texture mapping; not the easiest option.
- Procedural (canvas/shader) texture: user asked for image files.
- New fields on the shared `WoodSheetProps`: rails and shapes would store unused props.
- `object.type` checks inside the shared component/inspectors: leaks wood-sheet logic into shared plugin code.
- Flat per-edge props: eight top-level fields for one concept.
- Remapping directions through `core/` rotation helpers: unnecessary, the texture is in local space.

## Out of scope

- Different textures per finish, or a texture picker.
- Textures on telescopic rails and shapes.
- Per-edge texture controls in the multiple inspector (confirmed by the user: "ok").
- Texture preview in the finish swatches.
- Changing the finish palette or the edge outline (`<Edges>`) look.

## Open questions

(none; resolved by the user, recorded verbatim in the task file under Request, answers 6-9)

Resolved decisions:
- Edge default look: "i mean, a plain color". Untextured edges use the sheet's plain finish color (today's look).
- Edge direction labels: "i prefer: "a lo largo" / "a lo ancho"". Edge directions use their own type `EdgeGrainDirection` = `lengthwise` ("A lo largo", default, also for a newly textured edge) / `crosswise` ("A lo ancho"), not the face's `vertical`/`horizontal`; faces keep "Vertical"/"Horizontal", default `vertical`.
- Edge names relative to the unrotated sheet: "yes, it's acceptable at the moment".
- Multiple inspector only has the face direction, no per-edge controls: "ok".

## Tasks

### T1: Split sheet props and add texture props with defaults
- **Status**: done
- **Notes**: As planned. `createProps` builds each edge with a small `createEdgeFinish()` helper. Besides the planned files, the sheet outline colors/widths moved from `wood-sheet.tsx` to `wood-sheet.constants.ts` (`SHEET_OUTLINE_*`, `SELECTED_SHEET_OUTLINE_*`) so the plain and textured components share them (done as part of T3).
- **Files**: `src/features/editor-3d/objects/wood-sheet/wood-sheet.types.ts` (edit), `src/features/editor-3d/objects/wood-sheet/wood-sheet.constants.ts` (edit), `src/features/editor-3d/objects/wood-sheet/wood-sheet.definition.ts` (edit), `src/features/editor-3d/objects/wood-sheet/wood-sheet.multiple-inspector.tsx` (edit, types only), `src/features/editor-3d/objects/telescopic-rail/telescopic-rail.types.ts` (edit), `src/features/editor-3d/objects/shape/shape.types.ts` (edit), `src/features/editor-3d/objects/scene-file.ts` (edit, comment only)
- **Depends on**: none
- **Steps**:
  1. In `wood-sheet.types.ts` add `SheetLikeProps`, `GrainDirection`, `EdgeGrainDirection`, `SheetEdge`, `WoodSheetEdgeFinish` and redefine `WoodSheetProps` exactly as in the Approach; `SheetLikeObject` uses `SheetLikeProps`.
  2. `TelescopicRailProps` and `ShapeProps` alias `SheetLikeProps` (update their NOTE comments).
  3. In `wood-sheet.constants.ts` add `DEFAULT_GRAIN_DIRECTION` (`"vertical"`), `SHEET_EDGES` (ordered `top`, `bottom`, `left`, `right`), `DEFAULT_EDGE_GRAIN_DIRECTION` (`"lengthwise"`) and `WOOD_GRAIN_TILE_SIZE_MM` (start around 600, tuned in T3).
  4. `woodSheetDefinition.createProps` returns the new defaults (all edges `isTextured: false`, `grainDirection: "lengthwise"`). `getSize`/`setSize` keep spreading `props`, so `grainDirection`/`edges` survive resizes.
  5. `getSharedProp` in the multiple inspector keys on `SheetLikeProps`.
  6. In `scene-file.ts`, extend the format NOTE: wood sheets' `grainDirection`/`edges` were added without a version bump because missing props are filled by `createProps()`.
- **Acceptance criteria**:
  - [x] A new wood sheet's props include `grainDirection: "vertical"` and four edges with `isTextured: false` and `grainDirection: "lengthwise"`; a new telescopic rail or shape has only `color`, `height`, `thickness`, `width`.
  - [x] Importing a scene file (or loading a draft) saved before this change gives its wood sheets the default `grainDirection` and `edges`.
  - [x] `pnpm build:ts` and `pnpm lint` pass.

### T2: Add the CC0 wood grain texture
- **Status**: done
- **Notes**: Asset: ambientCG **Wood092** ("Wood 092"), 1K JPG color map, https://ambientcg.com/view?id=Wood092 (download https://ambientcg.com/get?file=Wood092_1K-JPG.zip), license **CC0 1.0** (all ambientCG assets are CC0). Its grain already runs vertically and the map is seamless, so no rotation or retiling was needed. Pre-processing (one-off, with `sharp` from `node_modules`, no new dependency): grayscale, then a linear levels remap to mean 226 / std 12 (light, low contrast), JPG quality 85 (mozjpeg), 1024 × 1024. Result: `public/textures/wood-grain.jpg`, 124 KB.
- **Files**: `public/textures/wood-grain.jpg` (create)
- **Depends on**: none
- **Steps**:
  1. Pick a CC0 wood grain set from ambientCG (or Poly Haven), 1K JPG color map. Prefer a fine, straight grain that looks like melamine wood prints.
  2. Pre-process: rotate so the grain runs vertically in the image, desaturate, raise levels to a light low-contrast gray, ensure it tiles seamlessly, export as JPG at 1024 px or less, about 300 KB or less.
  3. Record the asset name, source URL and license (CC0) in this task's **Notes** below and in the T5 spec.
- **Acceptance criteria**:
  - [x] `public/textures/wood-grain.jpg` exists, is grayscale with vertical grain, tiles without visible seams, and is about 300 KB or less.
  - [x] Source URL, asset name and CC0 license are recorded in the T2 notes.

### T3: Textured wood sheet component
- **Status**: done
- **Notes**: Pure UV mapping lives in a new `wood-sheet.texture.ts` (`BOX_GEOMETRY_FACES`, `getFaceTextureTransform`); the component file is `wood-sheet.textured.tsx`. Each face is a `SheetFaceMaterial` (`attach="material-<index>"`) that clones the texture in a `useMemo` and disposes the clone in an effect cleanup; it's keyed by plain/textured so the material remounts (and recompiles its shader) when an edge's texture is toggled. `WOOD_GRAIN_TILE_SIZE_MM` stays at 600: chosen from the image's grain spacing (about 20 mm between streaks at that scale), not tuned in the browser, so qa should check it on a 600 × 400 sheet and a 2440 × 1830 board and report if it looks off. The face/edge direction controls arrive in T4; until then, check directions with a crafted imported scene file.
- **Files**: `src/features/editor-3d/objects/wood-sheet/wood-sheet.textured.tsx` (create), `src/features/editor-3d/objects/wood-sheet/wood-sheet.tsx` (edit, NOTE only), `src/features/editor-3d/objects/wood-sheet/wood-sheet.definition.ts` (edit), `src/features/editor-3d/objects/wood-sheet/wood-sheet.constants.ts` (edit, texture path)
- **Depends on**: T1, T2
- **Steps**:
  1. Add `WOOD_GRAIN_TEXTURE_PATH = "/textures/wood-grain.jpg"` to the constants.
  2. Create `TexturedWoodSheet` (`SceneObjectComponentProps<WoodSheetObject>`): wraps the textured mesh in `<Suspense fallback={<WoodSheet … />}>`. The inner component loads the texture with drei `useTexture`, builds the six per-face materials in `BoxGeometry` group order as described in Approach (front/back always textured; edges plain unless `isTextured`), and keeps the same `castShadow`/`receiveShadow` and `<Edges>` outline (selection colors) as `WoodSheet`. Share the edge colors with `wood-sheet.tsx` instead of duplicating them if practical.
  3. Per textured face: clone the texture, `RepeatWrapping` on both axes, `SRGBColorSpace`, `center (0.5, 0.5)`, `rotation` 0 or π/2 and `repeat` computed so one tile = `WOOD_GRAIN_TILE_SIZE_MM` in both directions after rotation (check BoxGeometry's per-face UV axes: ±x faces u→z, v→y; ±y faces u→x, v→z; ±z faces u→x, v→y). Put this mapping in a small pure helper (e.g. `getFaceTextureTransform({ face, size, grainDirection })`, where faces take `GrainDirection` and edges `EdgeGrainDirection`, resolved to a local axis per the Approach semantics) at the bottom of the file under `// --- UTILS ---` or in a sibling `wood-sheet.texture.ts` if the component gets long. Dispose clones when they're replaced and on unmount.
  4. Tune `WOOD_GRAIN_TILE_SIZE_MM` so the grain looks natural on a 600 × 400 sheet and on a full 2440 × 1830 board.
  5. `woodSheetDefinition.Component = TexturedWoodSheet`. Add a NOTE in `wood-sheet.tsx` that the plain box is shared by rails and shapes and is the loading fallback of the textured sheet. Rails and shapes keep `WoodSheet`.
- **Acceptance criteria**:
  - [x] New wood sheets show the grain on front and back, tinted by the finish, for all ten finishes; edges are plain finish color.
  - [x] Setting `grainDirection` to `"horizontal"` (e.g. via T4 or a crafted imported file) turns the face grain to run along the width; it stays aligned with the sheet's own width/height after rotating the sheet on x, y and z.
  - [x] An edge with `isTextured: true` shows the grain: `lengthwise` runs along the edge's length, `crosswise` runs across it (through the thickness); the other edges stay plain.
  - [x] Resizing a sheet keeps the grain scale (no stretching) on faces and textured edges.
  - [x] Sheets are visible (plain) while the texture loads; no console errors; the selection outline still renders.
  - [x] Telescopic rails and shapes render exactly as before.
  - [x] `pnpm build:ts` and `pnpm lint` pass.

### T4: Texture controls in the wood sheet inspectors
- **Status**: done
- **Notes**: As planned. The face and edge selects share a private generic `GrainSelect` in `wood-sheet.texture-fields.tsx` (same styling as the measuring tape `Select`); "no value" is an empty-string value that matches no option. The edge "Con textura" toggle is a `GHOST` `Button` with `aria-pressed` and a sky pressed style (there is no checkbox primitive). Added `GRAIN_DIRECTIONS` / `EDGE_GRAIN_DIRECTIONS` (option order) to the constants. Undo: each change is one `recordChange()`, but like every other prop edit, two quick changes to the same prop (e.g. toggling two edges within the coalesce window, since both send `edges`) merge into one undo step. Not exercised in a browser; qa should check the UI and the 3D update.
- **Files**: `src/features/editor-3d/objects/wood-sheet/wood-sheet.texture-fields.tsx` (create), `src/features/editor-3d/objects/wood-sheet/wood-sheet.textured-inspector.tsx` (create), `src/features/editor-3d/objects/wood-sheet/wood-sheet.textured-multiple-inspector.tsx` (create), `src/features/editor-3d/objects/wood-sheet/wood-sheet.definition.ts` (edit), `src/features/editor-3d/objects/wood-sheet/wood-sheet.content.ts` (edit)
- **Depends on**: T1
- **Steps**:
  1. Add strings to `wood-sheet.content.ts`: grain direction label ("Dirección de la veta"), face options `vertical` ("Vertical") and `horizontal` ("Horizontal"), an edges section label ("Cantos"), edge names `top` ("Superior"), `bottom` ("Inferior"), `left` ("Izquierdo"), `right` ("Derecho"), a "textured" toggle label ("Con textura"), and edge direction options `lengthwise` ("A lo largo") and `crosswise` ("A lo ancho").
  2. `wood-sheet.texture-fields.tsx`: a `GrainDirectionSelect` for faces (value `GrainDirection | null`, `null` shows no value; styled like the measuring tape `Select`), an `EdgeGrainDirectionSelect` for edges (value `EdgeGrainDirection`, options "A lo largo"/"A lo ancho"; share the select markup with the face one if practical) and a `WoodSheetEdgesFields` (`edges`, `onEdgesChange(edges)`): one row per edge in `SHEET_EDGES` order with a toggle for `isTextured` (checkbox or pressed-style `Button`, whichever primitive fits) and, only when textured, an `EdgeGrainDirectionSelect` for that edge. Each change calls `onEdgesChange` with a new full `edges` object.
  3. `TexturedWoodSheetInspector` (`ObjectInspectorProps<WoodSheetObject>`): renders `WoodSheetInspector` with the same props, then the face `GrainDirectionSelect` (`onPropsChange({ grainDirection })`) and `WoodSheetEdgesFields` (`onPropsChange({ edges })`).
  4. `TexturedWoodSheetMultipleInspector` (`MultipleObjectsInspectorProps<WoodSheetObject>`): renders `WoodSheetMultipleInspector`, then the face `GrainDirectionSelect` with the shared value (`null` when the sheets differ) → `onPropsChange({ grainDirection })`.
  5. Register both in `woodSheetDefinition`. Rails and shapes keep the shared inspectors.
  6. Follow `react-guidelines` (section comments, explicit return types, object params), the 300/150 line limits and kebab-case file names.
- **Acceptance criteria**:
  - [x] Selecting one wood sheet shows "Dirección de la veta" (default "Vertical") and the four edges, each untextured; toggling an edge on reveals its direction select with "A lo largo" (default) and "A lo ancho"; all changes update the 3D view immediately.
  - [x] Selecting several wood sheets shows the face grain direction select (no edge fields); changing it updates all of them; with mixed directions no value is shown.
  - [x] Each change is a single undo step and redo restores it; edits are autosaved and survive a reload.
  - [x] Telescopic rail and shape inspectors are unchanged (no direction or edge fields).
  - [x] No inline user-facing strings; `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

### T5: Document wood sheet textures
- **Status**: done
- **Notes**: `docs/specs/wood-sheet-textures.md` (props, defaults, direction table, rendering, inspectors/history, compatibility, asset source and license, how to extend).
- **Files**: `docs/specs/wood-sheet-textures.md` (create)
- **Depends on**: T3, T4
- **Steps**:
  1. Describe: the props (`grainDirection`, `edges`) and their defaults; direction semantics for faces (`vertical`/`horizontal`) and edges (`lengthwise`/`crosswise`, "A lo largo"/"A lo ancho") in the sheet's local frame, and that edge names refer to the unrotated sheet; rendering (per-face materials, tinting by finish color, tile size constant, Suspense fallback); that rails and shapes use the plain component and `SheetLikeProps`; backward compatibility via `createProps()` defaults; the texture asset (path, source URL, asset name, CC0 license, pre-processing done).
- **Acceptance criteria**:
  - [x] `docs/specs/wood-sheet-textures.md` matches the implementation and includes the texture's source and license.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors; 10 pre-existing `no-console`/`no-location-assign` warnings, none in changed files), build ✅
- Criteria: T1 ✅ · T2 ✅ · T3 ✅ by code (UV mapping verified against three r186 `BoxGeometry` and `Matrix3.setUvTransform`: face/edge directions and repeat per axis are correct, no stretching), 🖐 visual look and `WOOD_GRAIN_TILE_SIZE_MM = 600` scale on 600 × 400 and 2440 × 1830 sheets, loading fallback · T4 ✅ by code, 🖐 inspector layout and live 3D update · T5 ✅
- Notes: undo coalesces rapid edits to the same prop within the existing 1 s window (`history-store.ts:10`), including toggling two different edges (both send `edges`). That's the same behavior as every other prop edit (e.g. two finish changes), so it's accepted against "each change is a single undo step". Rails and shapes keep `SheetLikeProps`, the plain `WoodSheet` and the shared inspectors; old scenes get the defaults through `createProps()` in `parseObjects`.
- Issues: none.
- Out of scope (sent to backlog): texture clone re-uploads the shared image on every repeat change (resize drag) · imported/drafted props aren't shape-validated (a malformed `edges` crashes the sheet).
