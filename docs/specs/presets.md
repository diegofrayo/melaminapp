# Presets ("Plantillas")

A fixed library of ready-to-use furniture, available in every project (signed in or not). The user opens the "Plantillas" modal from the topbar, picks a preset, clicks "Seleccionar" and then clicks the point of the 3D view where it goes. Added in `MLM-71`.

## Main files

- `src/features/editor-3d/presets/data/*.json`: one scene file per preset, in the same format as an exported scene.
- `src/features/editor-3d/presets/preset-catalog.ts`: the list of presets (`getPresets`, `getPreset`).
- `src/features/editor-3d/presets/presets.content.ts`: the names shown in the modal.
- `src/features/editor-3d/presets/preset-thumbnails-renderer.tsx`: generates the still images.
- `src/features/editor-3d/store/preset-thumbnails-store.ts`: the generated images, by preset id.
- `src/features/editor-3d/api/preset-commands.ts`: `insertPreset` and `setPresetThumbnail`.
- `src/features/editor-3d/api/placement-commands.ts`, `api/placement-utils.ts`: `startPresetPlacement` and the `preset` placement result (see "Placement mode" in `editor-interactions.md`).
- `src/features/editor-toolbar/components/presets-button.tsx`, `presets-modal.tsx`: the UI.

## Adding a preset

1. Build the piece in the editor and export the scene (or copy its JSON).
2. Save it as `src/features/editor-3d/presets/data/<preset-id>.json`.
3. Add its name to `presets.content.ts`.
4. Add its entry to `getPresetSources` in `preset-catalog.ts`.

Where the piece sits in the file doesn't matter, because it's always moved to the clicked point.

## Data flow

- **Parsing**: `getPresets` parses each file with `parseSceneDocument` the first time it's called and keeps the result, so the presets have stable identities. It's lazy because parsing needs the object registry, which isn't ready while the editor's modules are loading.
- **What's used**: only the `groups` and `objects` of the file. Its `categories`, `notes`, `boardSettings` and `sourceSceneId` are ignored, so a preset never changes the project's notes or boards. Guides are dropped (same as paste).
- **Placement**: `Placement` is either an object type or `{ type: "preset", presetId }`. `getPlacementResult` returns `{ kind: "preset", box, offset, preset, target }`: the preset's bounding box goes through `getInsertionPosition` as a single box (centered on the point, resting on the floor or against the clicked face, never below the floor), and `offset` is how far every object moves. The preview and the insertion both read this result.
- **Insertion**: `insertPreset` uses `createObjectCopies` (new ids, groups kept with their names, every object visible) and adds everything in one `recordChange()`. The new objects become the selection.
- **Objects list**: the groups of the preset (keeping their names) and any object outside a group go to the root of the list, and no category is created, so a preset's file doesn't need one. Inserting a preset again adds another group with the same name, like pasting.

## Previews

The toolbar never touches Three.js, so `PresetThumbnailsRenderer` lives in `editor-3d` and `PresetsButton` only mounts it while the modal is open. It renders the first preset without an image in a single canvas placed off screen (browsers limit the number of open WebGL contexts), stores the PNG data URL, moves on to the next one, and removes the canvas when none are left. Images last for the session.

- The scene has the editor's lights and background, no floor and no shadows. The camera uses the direction of the editor's initial view and is as far as needed to fit the preset's bounding sphere.
- `useTexture(WOOD_GRAIN_TEXTURE_PATH)` suspends until the texture is loaded, so the sheets never render their plain fallback and the image always has the real look.
- The canvas has `frameloop="never"`: `gl.render` is called by hand and `toDataURL` runs right after it, so `preserveDrawingBuffer` isn't needed.
- **Limits**: an image can miss what loads on its own after mounting (the font of a `text` object) and DOM-based labels (`Html`, e.g. the measuring tape's numbers).

## Invariants

- The modal only starts the placement. Only `completePlacement` changes the scene.
- A preset keeps its shape: every object moves by the same offset.
