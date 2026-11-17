# Presets ("Plantillas")

A library of ready-to-use furniture, available in every project (signed in or not). The user opens the "Plantillas" modal from the topbar, picks a preset, clicks "Seleccionar" and then clicks the point of the 3D view where it goes. Added in `MLM-71`. Since `MLM-81` the presets are the **templates** stored in the database (`melaminapp.templates`), which the admin manages on `/templates` (see `templates-admin.md`); nothing is bundled with the app anymore.

## Main files

- `src/features/editor-3d/presets/preset-catalog.ts`: the `Preset` type, `getPreset` and `createPreset` (drops guides).
- `src/features/editor-3d/store/presets-store.ts`: the presets as last loaded (`null` before the first load). Read with `usePresets()`.
- `src/features/editor-3d/presets/preset-thumbnails-renderer.tsx`: generates the still images.
- `src/features/editor-3d/store/preset-thumbnails-store.ts`: the generated images, by preset id.
- `src/features/editor-3d/api/preset-commands.ts`: `setPresets`, `insertPreset` and `setPresetThumbnail`.
- `src/features/data-client/clients/next-api/routes/templates/endpoints/find-all-public.ts`: `dataClient.templates.findAllPublic()`, `GET /api/templates/public` → backend `GET /melaminapp/public/templates` (no session needed).
- `src/features/editor-3d/api/placement-commands.ts`, `api/placement-utils.ts`: `startPresetPlacement` and the `preset` placement result (see "Placement mode" in `editor-interactions.md`).
- `src/features/editor-toolbar/components/presets-button.tsx`, `presets-modal.tsx`: the UI.

## Adding a preset

The admin creates a template on `/templates`, builds the piece in its editor (or pastes it from a project) and clicks "Guardar". It shows up in every user's modal the next time they open it. Where the piece sits in the scene doesn't matter, because it's always moved to the clicked point. A template without objects (e.g. just created) isn't shown.

## Data flow

- **Loading**: every time the modal opens, `PresetsPicker` calls `dataClient.templates.findAllPublic()` and passes the result to `editorCommands.setPresets`. While it loads, the presets of the previous load stay on screen; before the first load the modal says "Cargando plantillas…". A failed load shows an error and keeps whatever was loaded before. When the list is empty it says "Todavía no hay plantillas.".
- **Parsing**: the data client parses each template's `groups` and `objects` with `parseSceneDocument` (like an imported file). The backend leaves out a template whose stored scene doesn't parse, instead of failing the whole list.
- **`setPresets`**: drops guides (same as paste) and templates without objects, keeps the order of the backend (`position`), and drops the still image of every template whose groups/objects changed (or that is gone), so an edited template gets a new image.
- **What's used**: only the `groups` and `objects` of the template. Its `categories`, `notes` and `boardSettings` never reach the editor (the public route doesn't send them), so a preset never changes the project's notes or boards.
- **Placement**: `Placement` is either an object type or `{ type: "preset", presetId }`. `getPlacementResult` returns `{ kind: "preset", box, offset, preset, target }`: the preset's bounding box goes through `getInsertionPosition` as a single box (centered on the point, resting on the floor or against the clicked face, never below the floor), and `offset` is how far every object moves. The preview and the insertion both read this result.
- **Insertion**: `insertPreset` uses `createObjectCopies` (new ids, groups kept with their names, every object visible) and adds everything in one `recordChange()`. The new objects become the selection.
- **Objects list**: the groups of the preset (keeping their names) and any object outside a group go to the root of the list, and no category is created, so a preset's file doesn't need one. Inserting a preset again adds another group with the same name, like pasting.

## Previews

The toolbar never touches Three.js, so `PresetThumbnailsRenderer` lives in `editor-3d` and `PresetsButton` only mounts it while the modal is open. It renders the first preset without an image (`usePendingThumbnailPreset`, which reads the presets store and the thumbnails store) in a single canvas placed off screen (browsers limit the number of open WebGL contexts), stores the PNG data URL, moves on to the next one, and removes the canvas when none are left. Images last for the session, unless the template changes (see `setPresets`).

- The scene has the editor's lights and background, no floor and no shadows. The camera uses the direction of the editor's initial view and is as far as needed to fit the preset's bounding sphere.
- `useTexture(WOOD_GRAIN_TEXTURE_PATH)` suspends until the texture is loaded, so the sheets never render their plain fallback and the image always has the real look.
- The canvas has `frameloop="never"`: `gl.render` is called by hand and `toDataURL` runs right after it, so `preserveDrawingBuffer` isn't needed.
- **Limits**: an image can miss what loads on its own after mounting (the font of a `text` object) and DOM-based labels (`Html`, e.g. the measuring tape's numbers).

## Invariants

- The modal only starts the placement. Only `completePlacement` changes the scene.
- A preset keeps its shape: every object moves by the same offset.
- `editor-3d` never loads the templates itself (it can't depend on the data client); the toolbar loads them and hands them over with `setPresets`.
