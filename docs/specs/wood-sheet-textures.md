# Wood sheet textures

Wood sheets show a wood grain texture, tinted by their finish color, on their front and back faces, and optionally on each of their four edges. The user picks the grain direction of the faces and, per edge, whether it's textured and its direction. Telescopic rails and shapes keep the plain color.

## Main files

All under `src/features/editor-3d/objects/wood-sheet/`:

- `wood-sheet.types.ts`: `SheetLikeProps` (`color`, `height`, `thickness`, `width`), used by rails, shapes and the shared component/inspectors through `SheetLikeObject`; `WoodSheetProps` = `SheetLikeProps` + `grainDirection` + `edges`; `GrainDirection`, `EdgeGrainDirection`, `SheetEdge`, `WoodSheetEdgeFinish`.
- `wood-sheet.constants.ts`: `GRAIN_DIRECTIONS`, `DEFAULT_GRAIN_DIRECTION`, `EDGE_GRAIN_DIRECTIONS`, `DEFAULT_EDGE_GRAIN_DIRECTION`, `SHEET_EDGES` (inspector order), `WOOD_GRAIN_TEXTURE_PATH`, `WOOD_GRAIN_TILE_SIZE_MM`, and the outline colors/widths shared by the plain and textured components.
- `wood-sheet.definition.ts`: `createProps` defaults and `parseProps`; registers `TexturedWoodSheet`, `TexturedWoodSheetInspector` and `TexturedWoodSheetMultipleInspector`.
- `wood-sheet.texture.ts`: pure UV mapping (`BOX_GEOMETRY_FACES`, `getFaceTextureTransform`).
- `wood-sheet.textured.tsx`: the textured 3D component. `wood-sheet.tsx` is the plain box (rails, shapes and the loading fallback).
- `wood-sheet.orientation.ts`: how a sheet reads as placed (`MLM-53`): `isSheetSwappedByRotation(rotation)` (its own height is Base, the size along X, or Z for a side panel), `orientSheetEdges`, `orientGrainDirection` and `orientSheet` (used by the cutlist). Every swap is its own inverse, so the same functions map stored props to placed values and edits back.
- `wood-sheet.texture-fields.tsx`: `GrainDirectionSelect` (faces) and `WoodSheetEdgesFields` (per-edge toggle + direction select).
- `wood-sheet.textured-inspector.tsx` / `wood-sheet.textured-multiple-inspector.tsx`: wrap the shared `WoodSheetInspector` / `WoodSheetMultipleInspector` and add the texture fields.
- `wood-sheet.content.ts`: all the labels.
- `public/textures/wood-grain.jpg`: the texture image.

## Props and defaults

```ts
grainDirection: "vertical" | "horizontal"; // default "vertical"
edges: Record<"top" | "bottom" | "left" | "right", {
	isTextured: boolean;                      // default false (plain finish color)
	grainDirection: "lengthwise" | "crosswise"; // default "lengthwise"
}>;
notes: string;                                // default "" (plain text)
isExcludedFromCutlist: boolean;               // default false (see docs/specs/cutlist.md)
```

`edges` is always replaced as a whole (the commands shallow-merge props), so `WoodSheetEdgesFields` sends a new full object on every change.

## Direction semantics

Everything is in the sheet's own, unrotated frame (x = width, y = height, z = thickness). The texture lives in the box's local geometry space, so the object's rotation carries it along and `core/` needs no changes.

| Where | Value (label) | Grain runs along |
| --- | --- | --- |
| Front/back faces (±z) | `vertical` ("Vertical") | y, the height |
| Front/back faces (±z) | `horizontal` ("Horizontal") | x, the width |
| Top/bottom edges (±y) | `lengthwise` ("A lo largo") | x, along the edge |
| Top/bottom edges (±y) | `crosswise` ("A lo ancho") | z, through the thickness |
| Left/right edges (±x) | `lengthwise` ("A lo largo") | y, along the edge |
| Left/right edges (±x) | `crosswise` ("A lo ancho") | z, through the thickness |

This table is how the props are **stored**. The inspector shows them **as placed** (`MLM-53`): when the rotation turns the sheet's own height into Base (`isSheetSwappedByRotation`, the same rule as the cutlist, see "Orientation" in `docs/specs/cutlist.md`), "Ancho"/"Alto" show and edit `height`/`width`, "Vertical"/"Horizontal" swap, and the edges are renamed (own left → "Superior", right → "Inferior", top → "Izquierdo", bottom → "Derecho"). Edge names follow Base/Altura, not the scene's up/down, so on an upside-down sheet "Superior" may be at the bottom in the scene. Before `MLM-53`, the inspector always used the unrotated names.

## Rendering

- `TexturedWoodSheet` wraps the mesh in `<Suspense>` with the plain `WoodSheet` as fallback, so sheets are visible while the texture loads (drei `useTexture`).
- The box has six `meshStandardMaterial`s (`attach="material-<index>"`) in `BoxGeometry` group order: +x right, -x left, +y top, -y bottom, +z front, -z back.
- Front/back are always textured; an edge is plain `color` unless `edges[edge].isTextured`. Textured faces use `map` × `color`, so the light grayscale image is tinted by the finish.
- Each textured face clones the loaded texture (clones share the image) with `RepeatWrapping`, `SRGBColorSpace`, `center` (0.5, 0.5), a `rotation` of 0 (grain along the face's v axis) or π/2 (along u), and a `repeat` of face size / `WOOD_GRAIN_TILE_SIZE_MM` (600 mm), so the grain keeps its real-world scale on any size. One clone is created per face when it becomes textured (`useMemo` on the source texture only) and kept while the face stays textured: creating a clone bumps the shared image's version and uploads it to the GPU again, so size and grain direction changes (every frame of a resize drag) only update `repeat`/`rotation` in place in a layout effect, without `needsUpdate`, since three.js recomputes the texture matrix on every render. `needsUpdate` isn't set explicitly because `clone()` already marks the clone for upload. Clones are disposed when the face turns plain and on unmount. A face material is remounted when it switches between plain and textured, because the shader is compiled with or without a map.

## Inspectors and history

- Single sheet: the shared fields, then "Dirección de la veta", the "Cantos" section (per edge: a "Con textura" toggle button with `aria-pressed`, and the edge's direction select only while textured) and "Notas" (`wood-sheet.notes-field.tsx`, a native resizable `<textarea>` since there's no textarea primitive; each keystroke calls `onPropsChange({ notes })`, and consecutive keystrokes coalesce into one undo step). Last comes the "Incluir en la lista de cortes" checkbox. The checkbox, the name, the finish, the notes and the "Con textura" edges feed the cutlist (`docs/specs/cutlist.md`), where a textured edge shows as "Sí" in its canto column.
- Several wood sheets (the multiple inspector only shows when every selected object has the same type): the shared fields plus the face direction select, empty when the sheets differ. No per-edge controls and no notes. It also has the "Incluir en la lista de cortes" checkbox, indeterminate when the sheets differ.
- Edits go through `onPropsChange` → `editorCommands.updateObjectProps` / `updateObjectsProps`, which call `recordChange()`: one undo step per change (rapid changes to the same prop within the coalesce window merge into one, like any other prop edit).
- Rails and shapes keep the shared inspectors and the plain component. The shared `WoodSheetInspector` orients "Ancho"/"Alto" for them too.
- The multiple inspector shows and sets the **stored** grain direction: one `onPropsChange` is applied to every selected sheet, so it can't follow each sheet's rotation.

## Compatibility

`parseWoodSheetProps` (`wood-sheet.parse-props.ts`, the sheet's `parseProps`; see `docs/specs/scene-file.md`) gives each missing or invalid prop its `createProps()` default, edge by edge, so scene files, drafts and cloud projects saved before textures (or notes, `MLM-52`) existed load with vertical grain, plain edges and empty notes, and a malformed `edges` (e.g. `{}`) or `grainDirection` doesn't break the sheet. No `SCENE_FILE_VERSION` bump.

## Texture asset

- **Source**: ambientCG **Wood092** ("Wood 092"), 1K JPG color map, https://ambientcg.com/view?id=Wood092
- **License**: CC0 1.0 (public domain, no attribution required).
- **Pre-processing** (one-off, with `sharp`): grayscale, linear levels remap to a light low-contrast gray (mean 226, std 12), 1024 × 1024 JPG at quality 85. The original grain already runs vertically and tiles seamlessly. Result: `public/textures/wood-grain.jpg`, about 124 KB.

## Extending

- Another texture or per-finish textures: change `WOOD_GRAIN_TEXTURE_PATH` (or map finishes to paths) and keep images grayscale with vertical grain, since the UV mapping assumes it.
- Textures on another sheet-like type: give it `WoodSheetProps` and the textured component/inspectors in its definition instead of the shared plain ones.
