# Scene viewer

Manual test cases for the public read-only viewer (task `MLM-64`): the "Ver la escena" item of the projects list opens `/viewer/<projectId>`, where anyone with the URL can look at the scene saved in the cloud without being able to change it. Code: `src/features/pages/viewer/`, `src/features/editor-3d/scene/viewer-canvas.tsx`, `src/features/pages/home/components/project-actions.tsx`. Spec: `docs/specs/scene-viewer.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, the backend with the public route deployed, signed in, and a saved cloud project P with a few objects, one of them hidden. The cases marked "Phone" use a phone or a device emulation 440px wide.

## TC-scene-viewer-01: Open the viewer from the projects list
- **Steps**:
  1. Go to `/`.
  2. Open the actions dropdown of P.
  3. Click "Ver la escena".
- **Expected**: 2: the menu shows "Ver la escena" (with an eye icon), "Renombrar" and "Archivar". 3: a new tab opens at `/viewer/<id of P>`, and the projects list stays open in the first tab.

## TC-scene-viewer-02: The scene fills the page, with no editor UI
- **Steps**:
  1. Open `/viewer/<id of P>`.
- **Expected**: the tab title is "<name of P> | Melaminapp". The scene fills the whole window, with the zoom buttons and the view cube over it. There's no toolbar, bottom bar, properties column or objects list. The hidden object isn't shown.

## TC-scene-viewer-03: Anyone with the URL can view it
- **Steps**:
  1. Open `/viewer/<id of P>` in a private window, with no session.
  2. Open it signed in as a different user.
- **Expected**: 1–2: the scene shows, with no sign-in prompt.
- **Automation notes**: `GET /melaminapp/public/projects/<id>` without a token returns `200`.

## TC-scene-viewer-04: Objects can't be selected or changed
- **Steps**:
  1. In the viewer, click an object.
  2. Double-click it.
  3. Right-click on it and on the empty floor.
  4. Drag from an object.
- **Expected**: 1–3: nothing is selected, no handles or dimensions appear, and no menu opens. 4: the camera orbits and the object stays in place.

## TC-scene-viewer-05: Keyboard shortcuts do nothing
- **Steps**:
  1. In the viewer, press Ctrl/⌘+Z, Delete, Ctrl/⌘+A, Ctrl/⌘+C and Ctrl/⌘+V.
- **Expected**: the scene doesn't change, and nothing gets selected.

## TC-scene-viewer-06: Camera controls
- **Steps**:
  1. Drag on the scene.
  2. Use the mouse wheel.
  3. Click the zoom buttons.
  4. Click a face of the view cube.
- **Expected**: 1: the camera orbits. 2–3: it zooms. 4: the camera turns to that face.

## TC-scene-viewer-07: Phone: touch gestures
- **Steps**:
  1. Phone: open `/viewer/<id of P>`, with no session.
  2. Drag with one finger.
  3. Pinch with two fingers, then drag with two fingers.
  4. Tap an object.
  5. Tap the zoom buttons and the view cube.
  6. Rotate the phone to landscape.
- **Expected**: 1: the scene fills the screen, with no horizontal or vertical page scroll. 2: it orbits. 3: it zooms and pans, and the page itself doesn't zoom. 4: nothing happens. 5: they work and aren't cut off. 6: the scene refills the screen.

## TC-scene-viewer-08: Shows the version saved to the cloud
- **Steps**:
  1. In the editor, move an object in P and don't save.
  2. Open `/viewer/<id of P>` in a new tab.
  3. Click "Guardar" in the editor and reload the viewer.
- **Expected**: 2: the object is in its old position. 3: it's in the new position.

## TC-scene-viewer-09: The viewer doesn't change the project
- **Steps**:
  1. Open `/viewer/<id of P>`, and orbit and zoom for a while.
  2. Reload P in the editor.
- **Expected**: 2: no conflict modal, and the status reads "Todos los cambios guardados". The project's "Actualizado el" date on `/` didn't change.

## TC-scene-viewer-10: Project without a saved scene
- **Steps**:
  1. Create a project and don't add any object.
  2. Open its viewer URL.
- **Expected**: an empty scene with the floor grid, not an error.

## TC-scene-viewer-11: Archived project, unknown id and invalid id
- **Steps**:
  1. Copy the viewer URL of a project Q, archive Q and open the URL.
  2. Open `/viewer/00000000-0000-4000-8000-000000000000`.
  3. Open `/viewer/not-an-id`.
- **Expected**: 1–3: the 404 page.

## TC-scene-viewer-12: The notes stay private
- **Steps**:
  1. Add notes to P and save it.
  2. Open `/viewer/<id of P>` in a private window and search the page source and network responses for the text of the notes.
- **Expected**: the notes aren't there.
- **Automation notes**: the response of `GET /melaminapp/public/projects/<id>` only has `name`, `groups` and `objects`.

## TC-scene-viewer-13: Phone: projects list
- **Steps**:
  1. Phone: sign in, go to `/` and open the actions dropdown of a project with a long name.
  2. Open "Renombrar", close it, then open "Archivar" and cancel it.
  3. Tap "Ver la escena".
- **Expected**: 1: the long name is truncated, with no horizontal scroll, and the menu fits the screen. 2: both dialogs fit the screen. 3: the viewer opens in a new tab.

## TC-scene-viewer-14: Regression: the editor is unchanged
- **Steps**:
  1. Open P in the editor: select an object, move it with the moving mode, resize it and undo.
- **Expected**: everything works as before, and the initial camera is the same as in the viewer.
