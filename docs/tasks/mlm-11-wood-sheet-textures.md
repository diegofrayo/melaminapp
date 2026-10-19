# mlm-11: Wood grain texture on wood sheets, with selectable direction

- **ID**: mlm-11
- **Type**: feature
- **Status**: in-review
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-11-wood-sheet-textures
- **Plan**: `docs/plans/mlm-11-wood-sheet-textures.md`
- **Shipped**: https://github.com/diegofrayo/melamina-3d/pull/3
- **Started**: 2026-10-19 12:47
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

"i want that the wood-sheet objects have a texture in its background, not only a plain color. and i want to be able to choose the direction of the texture (vertical or horizontal)"

Follow-up answers from the user (verbatim):

1. Which finishes get a texture → "whatever, the best for you, the easiest option".
2. Texture source (generated in code vs image files) → "from image files, use free textures".
3. Direction semantics (horizontal = grain along the sheet's width, vertical = along its height, chosen per sheet in the inspector and in the multiple inspector) → "you got it about the direction. default is vertical".
4. Telescopic rails and shapes → "only wood-sheet objects, telescopic rails keep plain color". Shapes keep plain color too.
5. Edges (thickness faces) → "by default, the edges dont have a color, but the user needs to be able to apply a texture in each edge and selects the direction".

Answers to the plan's open questions (verbatim), recorded as resolved decisions:

6. Edge default look → "i mean, a plain color". Untextured edges keep the sheet's plain finish color (no texture), as today.
7. Edge direction labels → "i prefer: "a lo largo" / "a lo ancho"". Edge direction options are "A lo largo" (stored as `lengthwise`, grain along the edge) and "A lo ancho" (stored as `crosswise`, grain across the edge, through the thickness), with their own `EdgeGrainDirection` type instead of reusing the face's `vertical`/`horizontal`. Default for every edge (including a newly textured one): `lengthwise`. The face direction select stays "Vertical"/"Horizontal" (`vertical`/`horizontal`), default `vertical`.
8. Edge names ("Superior", "Inferior", "Izquierdo", "Derecho") refer to the sheet's own unrotated orientation, so after rotating a sheet the "top" edge may not be on top in the scene → "yes, it's acceptable at the moment".
9. The multiple inspector only has the face grain direction, no per-edge controls → "ok".

## Problem

Every sheet-like object is drawn as a box with a single plain-color material: `WoodSheet` (`src/features/editor-3d/objects/wood-sheet/wood-sheet.tsx:22-33`) renders `<boxGeometry>` + `<meshStandardMaterial color={color} />` for all six faces. The same component and inspectors (`wood-sheet.inspector.tsx`, `wood-sheet.multiple-inspector.tsx`) are reused by `telescopic-rail` and `shape` (`telescopic-rail.definition.ts:27-29`, `shape.definition.ts:25-27`), and their props types alias `WoodSheetProps` (`telescopic-rail.types.ts:5`, `shape.types.ts:5`). `WoodSheetProps` (`wood-sheet.types.ts:3-10`) only has `color`, `height`, `thickness` and `width`, so there is nowhere to store a texture direction or per-edge texture settings, and nothing in the UI to change them.

## Proposed approach

Summary (details and task breakdown in the plan):

- **Texture choice (answer 1, easiest option)**: one CC0 wood grain image (from ambientCG or Poly Haven), pre-processed into a light, low-contrast grayscale image, used on **every** finish and tinted by the sheet's finish color (Three.js multiplies `map` by `color`). The finish picker and `MELAMINE_FINISHES` stay unchanged. One small file under `public/textures/`.
- **Data**: split the props so only wood sheets get the new fields. A new `SheetLikeProps` (today's four fields) is used by rails, shapes and the shared component/inspectors; `WoodSheetProps` = `SheetLikeProps` + `grainDirection` (`"vertical"` | `"horizontal"`, `"vertical"` default) + `edges` (per edge `top`/`bottom`/`left`/`right`: `isTextured` (default `false`) and its own `grainDirection`: `"lengthwise"` ("A lo largo", default) | `"crosswise"` ("A lo ancho")).
- **Backward compatibility**: `parseSceneDocument` already merges `definition.createProps()` under the saved props (`scene-file.ts:86`), so existing files, local drafts and cloud projects load with the defaults (vertical grain on both faces, plain edges). No scene file version bump.
- **Rendering**: a new component used only by the wood-sheet definition renders the box with one material per face: front/back faces always textured with the sheet's direction; each edge face plain (today's look) unless textured. Texture repeat follows the face size in millimeters so the grain is never stretched. The texture lives in the sheet's local geometry space, so the object's rotation carries it along and "vertical/horizontal" always refer to the sheet's own height/width with no change to `core/` rotation code. Rails and shapes keep rendering the existing plain `WoodSheet`.
- **UI**: the wood-sheet inspector gets a "grain direction" select and, per edge, a "textured" toggle plus its direction; the wood-sheet multiple inspector gets the grain direction select (shows no value when the selected sheets differ). Changes go through the existing `onPropsChange` → `editorCommands.updateObjectProps` / `updateObjectsProps`, which already call `recordChange()`. Strings in `wood-sheet.content.ts`.

Rejected:
- Grain only on wood finishes plus noise on solids: needs two textures and a finish → texture mapping; not the easiest.
- Procedural texture generated in code: the user asked for image files.
- Adding the new fields to the shared `WoodSheetProps`: rails and shapes would carry and save props they never use.
- Branching on `object.type === "wood-sheet"` inside the shared component/inspectors: leaks one type's logic into the shared plugin code.
- Flat edge props (`topEdgeIsTextured`, `topEdgeGrainDirection`, …): eight top-level props for one concept; the nested `edges` object is replaced as a whole on each edit.

## Acceptance criteria

- [x] A new wood sheet shows a wood grain texture on its front and back faces, tinted by its finish color, for every finish in the picker; light finishes (e.g. "Blanco") still read as that color with a subtle grain.
- [x] The grain runs along the sheet's height by default ("vertical"); choosing "horizontal" in the inspector makes it run along the sheet's width. The grain direction stays correct relative to the sheet after rotating it in any axis.
- [x] The grain keeps the same real-world scale on small and large sheets and when resizing (no stretching).
- [x] By default the four edges (thickness faces) look like today (plain finish color, no texture). In the single-sheet inspector each edge ("Superior", "Inferior", "Izquierdo", "Derecho", named after the sheet's unrotated orientation) can be textured independently, and each textured edge has its own direction selector with "A lo largo" (default: grain runs along the edge) and "A lo ancho" (grain runs across the edge, through the thickness).
- [x] With several wood sheets selected (only wood sheets), the multiple inspector shows the face grain direction select (no per-edge controls); changing it applies to all of them in one undo step; when they differ, no value is shown.
- [x] Telescopic rails and shapes look and behave exactly as before (plain color, same inspectors, no new props saved for them).
- [x] Every texture/direction change is undone/redone with Ctrl/⌘+Z / redo, is autosaved like other edits, and survives export/import of the scene file and reloading a local draft or cloud project.
- [x] Scenes, drafts and cloud projects saved before this change load without errors; their wood sheets show vertical grain on the faces and plain edges.
- [x] The texture is a CC0 image stored under `public/textures/` (small: roughly 300 KB or less); its source URL, asset name and license are recorded in the plan and in `docs/specs/`.
- [x] While the texture is loading, sheets are still visible (plain color), never missing.
- [x] All new user-facing text comes from `wood-sheet.content.ts`.
- [x] `docs/specs/wood-sheet-textures.md` describes the props, defaults, direction semantics and rendering.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

(none; all resolved, see answers 6-9 under Request)

## QA review
