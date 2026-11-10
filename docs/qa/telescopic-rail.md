# Telescopic rail test cases

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, `/project/<uuid>` open.

## TC-telescopic-rail-01: New rail and width select
- **Steps**:
  1. Add a telescopic rail and select it.
  2. Open the "Ancho" select in the inspector.
  3. Pick "700 mm".
  4. Press `Ctrl/⌘ + Z`, then redo.
- **Expected**: 1: the rail is 450 mm wide and "Ancho" is a select showing "450 mm", not cut off, with "45 cm" below it; "Alto" and "Espesor" are still numeric inputs. The select's label and box line up with those of the two inputs. 2: the options are 250, 300, 350, 400, 450, 500, 550, 600, 650 and 700 mm, in that order. 3: the rail is 700 mm long in the 3D view and the select shows "700 mm" with "70 cm" below it. 4: undo returns it to 450 mm in one step and redo to 700 mm.
- **Automation notes**: `createProps().width === 450`; `updateObjectProps` with `{ width: 700 }` is one history entry.

## TC-telescopic-rail-02: No resize handles
- **Steps**:
  1. Select a telescopic rail in the 3D view.
  2. Group two parallel rails (`Ctrl/⌘ + G`) and select the group.
- **Expected**: 1 and 2: neither face spheres nor corner cubes are shown. The rail can still be moved.
- **Automation notes**: `getResizableWorldAxes(rail)` is empty for any rotation.

## TC-telescopic-rail-03: A group with rails can be resized along their length
- **Preconditions**: "Cajon basico" placed from "Plantillas". Double click one "Riel" to select it alone and note its "Ancho" and position; then click the group to select it whole.
- **Steps**:
  1. Drag the handle on the front face (the Z axis, on the "Tapa" side) outwards about 10 cm.
  2. Select the "Riel" alone again and compare its "Ancho" and position with the noted ones.
  3. Select the group and press `Ctrl/⌘ + Z` once.
  4. Repeat step 1 with the handle on the back face, and step 2.
  5. Repeat step 1 with a corner cube, moving the pointer along Z.
- **Expected**: 1: the group gets about 10 cm longer: laterals and base stretch, the panels keep their 15 mm thickness. 2: both are exactly the same, for both rails. 3: everything returns to where it was in one step. 4: the back face moves and the rails stay exactly where they were. 5: same as with the face handle.
- **Automation notes**: `resizeObjects` along the rail's length returns the rail unchanged (same reference); `createStretchMapping` isn't `null` for the template.

## TC-telescopic-rail-04: Several rails selected
- **Preconditions**: rails A and B at 450 mm, rail C at 600 mm.
- **Steps**:
  1. Select A and B (Ctrl/⌘ + click in the objects list).
  2. Add C to the selection.
  3. Pick "300 mm" in "Ancho".
  4. Press `Ctrl/⌘ + Z` once.
- **Expected**: 1: "Ancho" shows "450 mm" with "45 cm" below it. 2: "Ancho" shows no value and no centimeters. 3: all three are 300 mm. 4: A and B return to 450 mm and C to 600 mm. The thickness and finish fields work as before.

## TC-telescopic-rail-05: Saved widths outside the list become 450 mm
- **Preconditions**: a new project with a rail, exported with "Exportar escena (.json)".
- **Steps**:
  1. Set the rail's `"width": 460` in the file and import it.
  2. Set it to `499.9999999` and import it.
  3. Set it to `300` and import it.
  4. Set it to `"abc"` and import it.
  5. Repeat step 1 with a local draft or a cloud project saved with a 460 mm rail, then reload the page.
- **Expected**: 1: the rail is 450 mm and stays centered at the position in the file. 2: 500 mm. 3: 300 mm. 4: 450 mm (the default). 5: the rail loads at 450 mm. No errors are shown.
- **Automation notes**: table test of `parseTelescopicRailProps` with the values above.

## TC-telescopic-rail-06: "Cajon basico" template
- **Steps**:
  1. Open "Plantillas", select "Cajon basico" and place it.
  2. Select each of its two "Riel" objects.
- **Expected**: 2: "Ancho" shows "450 mm" and each rail ends flush with the front end of its "Lateral" and 10 mm short of its back end.

## TC-telescopic-rail-07: Other box-like objects are unchanged (regression)
- **Steps**:
  1. Select a shape, then a wood sheet.
  2. Change "Ancho" in the inspector of each and drag their resize handles.
- **Expected**: Both still have a numeric "Ancho" input and their resize handles, as before.

## TC-telescopic-rail-08: Resizing a group across the rails' length
- **Preconditions**: "Cajon basico" placed and its group selected.
- **Steps**:
  1. Drag the right handle (X axis) outwards about 10 cm.
  2. Press `Ctrl/⌘ + Z`, then drag the top handle (Y axis) upwards about 5 cm.
- **Expected**: 1: the group gets wider; the rails keep their size and each one stays attached to the outside of its "Lateral". 2: the group gets taller; the rails keep their size and move proportionally with the group.

## TC-telescopic-rail-09: Shrinking a group below the rails' length
- **Preconditions**: "Cajon basico" placed and its group selected.
- **Steps**:
  1. Drag the front handle (Z axis) inwards about 10 cm, then release.
  2. Look at the group's handles and selection box.
  3. Drag the same handle outwards about 5 cm, then inwards about 5 cm.
  4. Select the "Riel" alone and pick "300 mm" in "Ancho".
- **Expected**: 1: the group gets about 10 cm shorter; the rails stay exactly where they were and stick out of the front. 2: the front handle is on the face of the "Tapa", not at the end of the rails; the selection box and its dimension labels still include the rails. 3: the handle follows the pointer without jumps and the rails don't change. 4: the rail is 300 mm long, centered where it was.

## TC-telescopic-rail-10: The rule follows the rail's length, not the Z axis
- **Preconditions**: a telescopic rail rotated so it lies along X, grouped with a shape that's longer than it along X.
- **Steps**:
  1. Select the group and drag its right handle outwards about 10 cm.
  2. Press `Ctrl/⌘ + Z` and drag the handle on the Z axis outwards about 10 cm.
- **Expected**: 1: the shape stretches and the rail stays exactly where it was. 2: the shape stretches and the rail keeps its size and moves with the group.

## TC-telescopic-rail-11: Groups without rails resize as before (regression)
- **Preconditions**: two shapes side by side and a wood sheet, grouped; the group selected.
- **Steps**:
  1. Drag a face handle, then a corner cube.
  2. Press `Ctrl/⌘ + Z` after each drag.
- **Expected**: The handles sit on the group's box, sizes change as before (sheet thickness stays, the rest stretches), and each undo restores the group in one step.
