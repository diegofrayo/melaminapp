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

## TC-telescopic-rail-03: A group with rails keeps their width
- **Preconditions**: a wood sheet and a telescopic rail lying along the same axis, grouped.
- **Steps**:
  1. Select the group and drag the handle on the axis along the rail's length to make the group longer.
  2. Press `Ctrl/⌘ + Z`.
- **Expected**: 1: the sheet stretches; the rail keeps its width and only moves. 2: everything returns to where it was in one step.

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
- **Expected**: 2: "Ancho" shows "450 mm" and each rail is centered along its "Lateral", ending 5 mm short of it at both ends.

## TC-telescopic-rail-07: Other box-like objects are unchanged (regression)
- **Steps**:
  1. Select a shape, then a wood sheet.
  2. Change "Ancho" in the inspector of each and drag their resize handles.
- **Expected**: Both still have a numeric "Ancho" input and their resize handles, as before.
