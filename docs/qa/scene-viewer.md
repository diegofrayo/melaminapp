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

## TC-scene-viewer-04: Objects can't be changed
- **Steps**:
  1. In the viewer, click an object.
  2. Double-click it.
  3. Right-click on it and on the empty floor.
  4. Drag from an object.
- **Expected**: 1–2: the object is highlighted, with no resize handles, and no rename starts. 3: no menu opens. 4: the camera orbits, the object stays in place and the selection doesn't change.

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
  4. Tap an object, then tap empty space.
  5. Tap the zoom buttons and the view cube.
  6. Rotate the phone to landscape.
- **Expected**: 1: the scene fills the screen, with no horizontal or vertical page scroll. 2: it orbits. 3: it zooms and pans, and the page itself doesn't zoom. 4: the properties container appears at the top, fits the screen and doesn't cover the zoom buttons or the view cube, then hides. 5: they work and aren't cut off. 6: the scene refills the screen.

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

## TC-scene-viewer-15: Properties of the selected object
- **Preconditions**: P has a wood sheet A named "Lateral", 60 cm wide, 200 cm high and 1,8 cm thick, at X 100 mm, Y 1000 mm, Z 0, and another object B.
- **Steps**:
  1. Click A.
  2. Try to select and type in the values of the container.
  3. Click B.
  4. Click empty space.
- **Expected**: 1: A is highlighted, and a container at the top of the page shows "Lateral", then Posición (X `100mm / 10cm`, Y `1000mm / 100cm`, Z `0mm / 0cm`) and Tamaño (Ancho `600mm / 60cm`, Alto `2000mm / 200cm`, Espesor `18mm / 1,8cm`). 2: there are no inputs, nothing can be changed. 3: the highlight and the values change to B. 4: the highlight and the container go away.

## TC-scene-viewer-16: An object of a group selects only that object
- **Preconditions**: P has a group with several objects.
- **Steps**:
  1. Click an object of the group.
- **Expected**: only that object is highlighted, with no dashed box around the group, and the container shows that object's name and values.

## TC-scene-viewer-17: A rotated object shows its own size
- **Preconditions**: P has a wood sheet 60 cm wide and 200 cm high, rotated 90° on Z.
- **Steps**:
  1. Click it in the viewer, then open it in the editor.
- **Expected**: both show Ancho 60 cm and Alto 200 cm.

## TC-scene-viewer-18: Objects without every dimension
- **Preconditions**: P has a guide line, a measuring tape and a text.
- **Steps**:
  1. Click each of them.
- **Expected**: the guide line shows only Posición, the measuring tape only Ancho under Tamaño, and the text only Ancho and Alto.

## TC-scene-viewer-19: Dragging keeps the selection
- **Steps**:
  1. Click an object.
  2. Drag on empty space, then drag from another object.
- **Expected**: 2: the camera orbits, and the first object stays selected with its container open.

## TC-scene-viewer-20: Long object name
- **Preconditions**: an object with a very long name.
- **Steps**:
  1. Phone: tap the object.
- **Expected**: the name is truncated in one line, and the container doesn't grow past the screen.

## TC-scene-viewer-21: Selecting doesn't change the project
- **Steps**:
  1. In the viewer, select several objects.
  2. Reload the project in the editor.
- **Expected**: 2: no conflict modal, and the status reads "Todos los cambios guardados".

## TC-scene-viewer-22: The viewer shows the local draft

- **Steps**:
  1. Open P in the editor and move an object, without saving to the cloud.
  2. Click the eye button of the toolbar.
  3. Open the same URL in a private window.
- **Expected**: 2: the viewer shows the moved object, with a "Mostrando la versión local" label at the bottom left; hovering it explains that other devices see the cloud version. 3: the object is where it was in the last cloud save, and there's no label.

## TC-scene-viewer-23: Without a draft, the cloud save

- **Steps**:
  1. Save P to the cloud from the editor.
  2. Open the viewer of P in another browser, or after clearing this site's data.
- **Expected**: 2: the last cloud save shows, with no label.

## TC-scene-viewer-24: A project only in this browser is still a 404

- **Steps**:
  1. Signed in, create a new project and add an object, without saving it to the cloud.
  2. Change `/project/` to `/viewer/` in the URL.
- **Expected**: 2: a 404 page, even though this browser has a draft for that id.

## TC-scene-viewer-25: The viewer doesn't change the draft

- **Steps**:
  1. With unsaved changes in P, open its viewer, select objects and open doors or drawers (`docs/qa/object-actions.md`).
  2. Go back to the editor tab and reload it.
- **Expected**: 2: the editor shows the same unsaved changes as before, with no conflict modal caused by the viewer.

## TC-scene-viewer-26: The viewer follows the editor live

- **Steps**:
  1. Open P in the editor and its viewer in another tab of the same browser, side by side (two windows).
  2. In the editor, move an object, change a sheet's finish, add an object and delete another.
  3. In the viewer, tap an object to show its properties, then resize that object in the editor.
  4. In the viewer, open a door or a drawer (`docs/qa/object-actions.md`), then change something else in the editor.
  5. Delete in the editor the object selected in the viewer.
- **Expected**: 2: each change shows in the viewer within about a second, without reloading, and the camera doesn't move; the "Mostrando la versión local" label shows. 3: it stays selected, and its properties show the new size. 4: the door or drawer stays open. 5: the properties box closes.

## TC-scene-viewer-27: Live updates are limited to the same browser

- **Steps**:
  1. Open the viewer of P in a private window (or on a phone), and the editor of P in a normal window.
  2. Change something in the editor without saving.
- **Expected**: 2: the private window (or the phone) doesn't change; it shows the cloud save until it's reloaded after the project is saved.
