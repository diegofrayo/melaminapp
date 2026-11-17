# Object actions

Manual test cases for the actions of wood sheets and groups (task `MLM-79`): "Abrir puerta" and "Abrir cajón" are configured in the "Acción" section of the editor panel and run in the viewer when their marker is clicked. Code: `src/features/editor-3d/actions/`, `src/features/editor-3d/scene/viewer-*.tsx`, `src/features/editor-panel/components/scene-action-*.tsx`. Spec: `docs/specs/object-actions.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, signed in, a cloud project P open in the editor, with a lone wood sheet S (not rotated, standing up as added), and a group D (a drawer: the "Cajon basico" template inserted from "Plantillas", which has two telescopic rails). The viewer shows the local draft in the browser you edit in (`TC-scene-viewer-22`), so the changes made in the editor show in the viewer (eye button in the toolbar) without saving to the cloud, live, with no reload (`TC-scene-viewer-26`). The cases marked "Phone" use a phone or a device emulation 440px wide.

## TC-object-actions-01: The "Acción" section of a wood sheet

- **Steps**:
  1. Select S.
  2. Open the "Al hacer clic en el visor" select of the "Acción" section.
  3. Choose "Abrir puerta".
  4. Open the "Dirección" select.
- **Expected**: 1: the section shows "Ninguna" selected and no direction select. 2: the options are "Ninguna" and "Abrir puerta" (no "Abrir cajón"). 3: a "Dirección" select appears with "Desde la izquierda", plus a hint about the hinge; the 3D view doesn't change. 4: the options are "Desde la izquierda", "Desde la derecha", "Desde arriba" and "Desde abajo".

## TC-object-actions-02: Only wood sheets get the section

- **Steps**:
  1. Select a telescopic rail of D (expand D in the objects list and click the rail).
  2. Add and select a "Forma", a "Texto" and a grooved board, one by one.
  3. Select S and another wood sheet with Ctrl/⌘ + click (a multiple selection that isn't a group).
- **Expected**: 1–3: there's no "Acción" section.

## TC-object-actions-03: The "Acción" section of a group

- **Steps**:
  1. Select D (click its row in the objects list).
  2. Open the "Al hacer clic en el visor" select.
  3. Group S with another wood sheet (Ctrl/⌘ + G), and open the select of that new group.
- **Expected**: 1: an "Acción" section shows "Ninguna". 2: the options are "Ninguna", "Abrir puerta" and "Abrir cajón". 3: the options are "Ninguna" and "Abrir puerta" (the group has no telescopic rail).

## TC-object-actions-04: Undo and redo

- **Steps**:
  1. Select S and set "Abrir puerta".
  2. Change the direction to "Desde arriba".
  3. Wait a couple of seconds and press Ctrl/⌘ + Z.
  4. Press Ctrl/⌘ + Z again, then Ctrl/⌘ + Shift + Z.
  5. Select D, set "Abrir cajón" and press Ctrl/⌘ + Z.
- **Expected**: 3: the direction is "Desde la izquierda" again. 4: the action goes back to "Ninguna", then comes back. 5: D's action goes back to "Ninguna".

## TC-object-actions-05: Mark in the objects list

- **Steps**:
  1. Give S "Abrir puerta" and D "Abrir cajón".
  2. Hover the new icon on each row.
  3. Set both back to "Ninguna".
- **Expected**: 1: the rows of S and D show a small pointer-click icon (next to the cutlist icon when there is one). 2: the tooltip reads "Tiene una acción en el visor". 3: the icons disappear.

## TC-object-actions-06: A drawer without rails

- **Steps**:
  1. Give D "Abrir cajón".
  2. Delete both telescopic rails of D.
  3. Select D.
  4. Open the viewer.
  5. Undo the deletions in the editor (or add a rail back to D) and reload the viewer.
- **Expected**: 3: the section still shows "Abrir cajón", with a yellow warning that the group has no telescopic rails. 4: D has no marker. 5: the warning is gone and D has its marker again.

## TC-object-actions-07: Saving, export and copies

- **Steps**:
  1. Give S "Abrir puerta" / "Desde la derecha" and D "Abrir cajón".
  2. Reload the page.
  3. Export the scene ("Exportar") and import the file into a new project.
  4. Duplicate S (Ctrl/⌘ + D) and D; copy and paste S.
  5. Open an older project or file saved before this change.
- **Expected**: 2–4: S, D and every copy keep their action and direction. 5: it loads as before, with every action "Ninguna".

## TC-object-actions-08: Markers in the viewer

- **Steps**:
  1. Give S "Abrir puerta" and D "Abrir cajón" and open the viewer.
  2. Orbit the camera around.
- **Expected**: 1: S shows a small blue circle at the center of its front face, D one at the center of the face it slides out of. Other objects and groups have none. 2: the circles keep the same size on screen and stay visible from any angle.

## TC-object-actions-09: Opening and closing a door

- **Steps**:
  1. With S as "Abrir puerta" / "Desde la izquierda", open the viewer and click its marker.
  2. Click the marker again.
  3. Repeat with "Desde la derecha", "Desde arriba" and "Desde abajo".
- **Expected**: 1: S turns 90° around its left edge, swinging out toward its front (toward the initial camera), animated; the marker moves with it and turns orange. 2: it closes, animated, and the marker turns blue. 3: it hinges on the right, top and bottom edge respectively, always opening toward its front.

## TC-object-actions-10: A rotated door

- **Steps**:
  1. Rotate S 180° around Y in the editor, with "Abrir puerta" / "Desde la izquierda", and open the viewer.
  2. Click its marker.
- **Expected**: 2: it opens toward the back of the scene (its own front now faces away), with the hinge on the world right: the direction follows the sheet's own frame.

## TC-object-actions-11: Opening and closing a drawer

- **Steps**:
  1. With D as "Abrir cajón", open the viewer and click its marker.
  2. Click the marker again.
  3. In the editor, rotate D 90° around Y, reload the viewer and repeat 1.
- **Expected**: 1: the whole group (rails included) slides toward the front by the rails' width (450 mm in "Cajon basico"), animated. 2: it slides back. 3: it slides along its rails, which now run along X, toward the side of the initial camera.

## TC-object-actions-12: A group door

- **Steps**:
  1. Group S with a small "Forma" placed on its front (a handle); give the group "Abrir puerta" / "Desde la derecha".
  2. Open the viewer and click the group's marker.
- **Expected**: 2: S and the handle turn together around the right edge of the group's box, toward the front.

## TC-object-actions-13: A door inside a drawer

- **Steps**:
  1. Give D "Abrir cajón" and its "Tapa" (the front wood sheet of D) "Abrir puerta" / "Desde abajo".
  2. Open the viewer, click D's marker, then the marker of "Tapa".
  3. Click D's marker again.
- **Expected**: 2: the drawer slides out with "Tapa" and its marker; then "Tapa" folds down on its own. 3: the drawer slides back with "Tapa" still open.

## TC-object-actions-14: Markers don't change the selection

- **Steps**:
  1. In the viewer, tap an object to show its properties.
  2. Click a marker.
  3. Click S itself (not its marker).
  4. Press on a marker and drag.
- **Expected**: 2: the action runs and the properties of the selected object stay shown. 3: S is selected and its properties show. 4: the camera doesn't orbit.

## TC-object-actions-15: Hidden objects

- **Steps**:
  1. Hide S in the editor, keep its door action, and open the viewer.
  2. Hide every object of D and reload the viewer.
- **Expected**: 1: neither S nor its marker shows. 2: neither D nor its marker shows.

## TC-object-actions-16: Reload resets the state

- **Steps**:
  1. Open S and D in the viewer.
  2. Reload the page.
- **Expected**: 2: both are closed again.

## TC-object-actions-17: Phone

- **Steps**:
  1. Phone. Open the viewer of P.
  2. Tap S's marker, then D's marker; tap them again.
  3. Drag with one finger starting on a marker.
- **Expected**: 2: they open and close like with a mouse. 3: the camera doesn't rotate.

## TC-object-actions-18: Regression: every marker shows on load (`MLM-80`)

- **Preconditions**: a cloud project with several lone wood sheets with "Abrir puerta" and several groups with "Abrir cajón" (e.g. project `2bf618cb-ee56-48ee-9b9e-2b9e43dc094b`, with 10 doors and 10 drawers), and the browser devtools console open.
- **Steps**:
  1. Open the viewer of the project, orbit the camera so every door and drawer is visible, and count the markers.
  2. In the devtools Elements panel, search for `aria-label="Abrir puerta"`, then for `aria-label="Abrir cajón"`.
  3. Read the console.
  4. Reload the page five times, repeating steps 1–3; then do it once more in a private window (the cloud scene).
  5. Add "Abrir puerta" to a wood sheet that's first in the objects list, in the editor open in another tab.
- **Expected**: 1: every door and drawer shows its blue marker, on its center. 2: one result per door and one per drawer. 3: no "Attempted to synchronously unmount a root while React was already rendering" message. 4: the same after every reload and in the private window. 5: the viewer shows its marker live.

## TC-object-actions-19: Regression: markers stay on their object (`MLM-80`)

- **Steps**:
  1. Open the viewer of P, and click S's marker, then D's marker.
  2. Orbit, zoom and pan the camera while they're open; then click both markers again.
  3. Select S (click it, not its marker) so the properties container shows, and look at the zoom buttons.
- **Expected**: 1: they open, and each marker moves with its door or drawer. 2: the markers keep their fixed size on screen and stay on their object; the clicks close them, and pressing on a marker never orbits the camera. 3: the markers still sit above the 3D view, and clicking one doesn't hide the properties.
