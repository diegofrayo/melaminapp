# Presets ("Plantillas")

Manual test cases for the presets library (MLM-71): a "Plantillas" button in the topbar opens a modal with one card per preset (still image + name); "Seleccionar" starts a placement and a click on the 3D view inserts the preset as a group at the root of the objects list. Code: `src/features/editor-3d/presets/`, `api/preset-commands.ts`, `api/placement-commands.ts`, `api/placement-utils.ts`, `src/features/editor-toolbar/components/presets-button.tsx`, `presets-modal.tsx`. Spec: `docs/specs/presets.md`.

Unless a case says otherwise, the preconditions are: signed out, new project, viewport 2048x1144, default camera, and a scene imported from this JSON (board A: 400 x 400 x 15 mm standing on the floor, centered at x = 0, so its top face is at y = 400 and its front face at z = 7.5):

```json
{"app":"melaminapp","version":3,"categories":[],"groups":[],"objects":[
{"id":"a","name":"Tablero 1","type":"wood-sheet","props":{"width":400,"height":400,"thickness":15},"position":{"x":0,"y":200,"z":0},"rotation":{"x":0,"y":0,"z":0},"groupId":null,"categoryId":null,"isHidden":false}]}
```

"Cajon basico" has 8 pieces (2 Lateral, Frontal, Base, Fondo, Tapa, 2 Riel) and its bounding box measures 593 mm (X) x 135 mm (height) x 475 mm (Z).

Since MLM-81 the presets are the templates stored in the database (backend migration `20261117150000_create_melaminapp_templates.sql`, which seeds "Cajon basico"), loaded every time the modal opens. The cases below assume the migration is applied, both env vars are set (`MELAMINAPP_ADMIN_EMAIL` in the backend, `ADMIN_EMAIL` in melaminapp) and "Cajon basico" is the only non-archived template with objects. TC-presets-09 to 12 cover the loading; editing templates is in `docs/qa/templates-admin.md`.

## TC-presets-01: Modal, preview and selection
- **Steps**:
  1. Hover the "Plantillas" button in the topbar (after the add buttons).
  2. Click it.
  3. Wait until the card shows its image.
  4. Click "Cajon basico".
  5. Click "Cancelar".
  6. Open the modal again.
- **Expected**: Step 1: a tooltip says "Plantillas". Step 2: a modal titled "Plantillas" opens with one card, "Cajon basico", and an enabled "Cancelar" and a disabled "Seleccionar". Step 3: the card shows a gray placeholder briefly and then a still image of the drawer, whole and centered, from a 3/4 angle, with the wood texture. The card shows the complete image (4:3, not clipped), edge to edge, with the name below it (regression, MLM-71: the card was the height of a regular button and clipped both). Step 4: the card gets a blue border and "Seleccionar" becomes enabled. Step 5: the modal closes and nothing changes in the scene. Step 6: no card is selected, "Seleccionar" is disabled and the image appears right away.
- **Automation notes**: after the load, `usePresets()` has one entry with 8 objects and 1 group; `usePresetThumbnail(<its id>)` goes from `null` to a `data:image/png` URL.

## TC-presets-02: Insert on the floor
- **Steps**:
  1. Open "Plantillas", select "Cajon basico" and click "Seleccionar".
  2. Move the pointer over empty floor to the right of A.
  3. Click the floor.
  4. Press `Ctrl/⌘ + Z`, then `Ctrl/⌘ + Shift + Z`.
- **Expected**: Step 1: the modal closes and the "Plantillas" button looks pressed. Step 2: the cursor over the 3D view is a crosshair, an orange marker sits on the floor under the pointer and a dashed orange box (593 x 135 x 475 mm) follows it, centered on the marker and standing on the floor. Nothing is added yet. Step 3: the drawer appears exactly where the outline was, on the floor (`min y` = 0), with the same shape as the preview; all its pieces are selected, the outline, marker and pressed style disappear and the cursor goes back to normal. Step 4: undo removes the drawer in one step, redo restores it.
- **Automation notes**: `startPresetPlacement(<id of "Cajon basico">)` after `setPresets`, mock `placementPointer`, `confirmPlacementPoint()`; `selectedObjectIds` has 8 new ids, `placement === null`, `history.past.length` +1, and the distances between pieces equal the ones in the JSON.

## TC-presets-03: Objects list and repeated insertions
- **Steps**:
  1. Insert "Cajon basico" on the floor.
  2. Look at the objects list.
  3. Insert it again somewhere else.
  4. Move the first drawer.
- **Expected**: Step 2: no category is created; at the root of the list there's a group "Cajon basico" with Lateral, Lateral, Frontal, Base, Fondo, Tapa, Riel and Riel. Step 3: a second group "Cajon basico" appears at the root with its own pieces, and only the new pieces are selected. Step 4: the second drawer doesn't move.
- **Automation notes**: `categories` stays empty; `groups` has two entries with `categoryId: null`; all ids are new and different between insertions.

## TC-presets-04: Insert against an object
- **Steps**:
  1. Start a "Cajon basico" placement and move the pointer over the middle of A's front face (away from its edges).
  2. Click.
  3. Undo, start the placement again and click on A's top face (the 15 mm strip at y = 400; zoom in if needed).
  4. Undo, start the placement again and click low on A's front face, near the floor.
- **Expected**: Step 2: the drawer sits in front of A, its back touching A's front face (`min z` = 7.5), centered on the clicked point. Step 3: the drawer rests on top of A (`min y` = 400). Step 4: the drawer never goes below the floor (`min y` = 0).
- **Automation notes**: `getPlacementResult` with normals `z+` and `y+`; assert `box.min`.

## TC-presets-05: Snapping and Alt
- **Steps**:
  1. Start a "Cajon basico" placement and move the pointer near A's top front right corner (200, 400, 7.5) without being exactly on it.
  2. Hold Alt without moving the pointer, then release it.
  3. Click.
- **Expected**: Step 1: the marker jumps onto the corner and the outline is centered on it. Step 2: with Alt the marker goes back to the raw point under the pointer; releasing Alt snaps it back. Step 3: the drawer is inserted centered on the corner.
- **Automation notes**: covered by `findPlacementPointer`, the same as a single object.

## TC-presets-06: Cancel and switch
- **Steps**:
  1. Start a "Cajon basico" placement and press Esc.
  2. Start it again and right click on the 3D view.
  3. Start it again and click the pressed "Plantillas" button.
  4. Start it again and click the "Tablero" add button, then click the floor.
  5. With the "Tablero" add button pressed, open "Plantillas", select the preset, click "Seleccionar" and click the floor.
  6. Start a "Cajon basico" placement and click the sky.
- **Expected**: Steps 1 to 3: the placement ends each time, the button stops looking pressed and nothing is added; the modal doesn't open in step 3. Step 4: "Tablero" looks pressed instead and the click inserts one board, not the drawer. Step 5: the drawer is inserted, not a board. Step 6: nothing is added and the placement stays active.
- **Automation notes**: `cancelPlacement()`; `startPlacement` replaces the preset placement and vice versa; `placementPointer === null` → `confirmPlacementPoint()` is a no-op.

## TC-presets-07: Inserted pieces behave like any other object
- **Steps**:
  1. Insert "Cajon basico".
  2. Open the cutlist and "Tableros".
  3. Change the size of the "Frontal".
  4. Reload the page.
  5. Sign in, open a saved project, insert the preset and save it.
- **Expected**: Step 2: the six wood sheets are listed; the project's notes and board sizes haven't changed. Step 3: only that piece changes. Step 4: the drawer is still there. Step 5: the preset works the same and is saved with the project.
- **Automation notes**: assert `notes` and `boardSettings` are unchanged by `insertPreset`.

## TC-presets-08: Regression, single-object placement
- **Steps**:
  1. Click the "Tablero" add button and click the floor.
  2. Click the "Cinta métrica" add button and create a tape with two clicks.
- **Expected**: Both work as described in `docs/qa/object-placement.md`, and the "Plantillas" button never looks pressed.
- **Automation notes**: `useIsPresetPlacementActive()` is `false` for object placements.

## TC-presets-09: Templates load from the backend, signed in and signed out
- **Steps**:
  1. Signed out, open a new project and click "Plantillas".
  2. Close the modal, sign in (any account, not the admin), open a project and click "Plantillas".
- **Expected**: In both cases, the first time the modal opens in the page it says "Cargando plantillas…" for a moment, then shows the "Cajon basico" card, which inserts as in TC-presets-02. In the browser's network tab there's a `GET /api/templates/public` with status 200 every time the modal opens.
- **Automation notes**: mock `dataClient.templates.findAllPublic`; assert `editorCommands.setPresets` is called with its result and the loading text is gone.

## TC-presets-10: Load error
- **Steps**:
  1. Open a new project in a fresh tab, open the browser's devtools and turn on "Offline" in the network tab.
  2. Click "Plantillas".
  3. Close the modal, turn "Offline" off and click "Plantillas" again.
  4. Close it, turn "Offline" on again and click "Plantillas".
- **Expected**: Step 2: "Cargando plantillas…" disappears and a red "No se pudieron cargar las plantillas. Inténtalo de nuevo." shows instead; no cards, "Seleccionar" disabled. Step 3: the card shows up and there's no error. Step 4: the red error shows, but the "Cajon basico" card from the previous load stays and can still be selected and inserted.
- **Automation notes**: `findAllPublic` rejects → `loadStatus === "error"`; with a previous `setPresets`, `usePresets()` keeps its list.

## TC-presets-11: An edited template updates in the modal (and its image)
- **Preconditions**: signed in as the admin; a project open in tab 1, and `/templates/<id of "Cajon basico">` open in tab 2.
- **Steps**:
  1. Tab 1: open "Plantillas" and wait for the image.
  2. Tab 2: delete the "Tapa" piece and click "Guardar".
  3. Tab 1: close the modal and open it again.
  4. Insert it on the floor.
  5. Tab 2: undo (Ctrl/⌘ + Z) and click "Guardar", so the template has its 8 pieces again.
- **Expected**: Step 3: the card shows a gray placeholder briefly and a new image without the top piece. Step 4: the inserted group has 7 pieces (no "Tapa"). After step 5, opening the modal again shows the original image.
- **Automation notes**: `setPresets` with a preset whose objects changed removes its key from `usePresetThumbnailsStore`; with the same content it keeps it.

## TC-presets-12: Order, archived and empty templates
- **Preconditions**: signed in as the admin. On `/templates`, create "Plantilla A" (leave it empty), create "Plantilla B" and add a wood sheet to it and save, then drag "Plantilla B" above "Cajon basico".
- **Steps**:
  1. In a project, open "Plantillas".
  2. On `/templates`, archive "Plantilla B" and open "Plantillas" in the project again.
- **Expected**: Step 1: two cards, "Plantilla B" first and "Cajon basico" second; "Plantilla A" isn't shown because it has no objects. Step 2: only "Cajon basico".
- **Automation notes**: `setPresets` drops presets with no objects and keeps the order it receives.
