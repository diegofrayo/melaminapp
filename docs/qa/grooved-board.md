# Grooved board

Manual test cases for the "Tablero ranurado" object (`MLM-61`): adding it, its flat color, the fixed 3 mm thickness, its inspectors, and how it shows up in the cutlist and the "Tableros" boards layout. Code: `src/features/editor-3d/objects/grooved-board/`, `src/features/editor-3d/objects/cutlist-objects.ts`, `src/features/editor-toolbar/utils/cutlist.ts`, `src/features/editor-toolbar/utils/boards-layout.ts`. Spec: `docs/specs/grooved-board.md`.

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open with an empty scene, and the default board size (2440 × 2150 mm) with "Corte de sierra" set to 4 mm in both board blocks (the default is 20 mm since `MLM-83`).

## TC-grooved-board-01: Add button and defaults

- **Steps**:
  1. Hover the add buttons in the toolbar.
  2. Click "Tablero ranurado", then click on the floor of the 3D view.
  3. Add a second one the same way.
- **Expected**: Step 1: right after the wood sheet button ("Tablero") there's a button with a square split by vertical lines, tooltip "Tablero ranurado". Step 2: a white 600 × 400 mm board, 3 mm thick (much thinner than a wood sheet), appears where you clicked and is selected; the objects list shows "Tablero ranurado 1" with the same icon. Step 3: "Tablero ranurado 2".

## TC-grooved-board-02: Flat color, no wood grain

- **Preconditions**: one wood sheet and one grooved board, side by side, both "Roble natural".
- **Steps**:
  1. Look at both up close, from the front and from the side.
  2. Select the grooved board and pick "Negro", then "Blanco" in "Acabado".
- **Expected**: Step 1: the wood sheet shows the wood grain; the grooved board is one flat color on every face, with no grain lines. Step 2: its color changes right away to each finish, still flat.

## TC-grooved-board-03: Inspector fields and read-only thickness

- **Steps**:
  1. Add a grooved board and look at its properties.
  2. Click into "Espesor" and try typing 10, pressing the up/down arrow keys and scrolling the mouse wheel on it. Then drag sideways on the "Espesor" label.
  3. Set "Ancho" to 800 and "Alto" to 500.
  4. Type "Fondo cajón" in "Notas" and uncheck "Incluir en la lista de cortes".
  5. Press Ctrl/⌘ + Z four times.
- **Expected**: Step 1: Ancho (600 mm, "60 cm" under it), Alto (400 mm), Espesor (3 mm, "0,3 cm" under it) in one row; then "Acabado" with the 10 finishes, "Notas" and "Incluir en la lista de cortes" (checked). There's no "Dirección de la veta" and no "Cantos". "Espesor" has a grey background, unlike Ancho and Alto. Step 2: the value stays at 3 mm; the cursor on the label is the normal arrow, not the resize one. Step 3: the board resizes in the 3D view. Step 4: the objects list shows the "left out of the cutlist" mark on the board. Step 5: the changes are undone one by one, back to 600 × 400, no notes and included; the thickness is 3 mm all along.

## TC-grooved-board-04: No thickness handle in the 3D view

- **Steps**:
  1. Select a grooved board and look at its resize handles.
  2. Drag a width handle and a height handle.
  3. Rotate it 90° on X (so its thickness points up) and look at the handles again.
- **Expected**: Step 1: handles only on the sides along its width and height, none on its front/back faces. Step 2: the width and height change, the inspector follows; Espesor stays 3 mm. Step 3: still no handle along its thickness (now the vertical axis).

## TC-grooved-board-05: Several grooved boards selected

- **Preconditions**: three grooved boards: A "Blanco", B "Blanco", C "Nogal"; C has "Incluir en la lista de cortes" unchecked.
- **Steps**:
  1. Select A, B and C (Shift/Ctrl/⌘ click in the objects list) and look at the properties.
  2. Pick "Negro" in "Acabado".
  3. Click "Incluir en la lista de cortes".
  4. Add a wood sheet to the selection.
- **Expected**: Step 1: "Acabado" with no finish selected (they differ) and "Incluir en la lista de cortes" indeterminate; no thickness, notes, grain or edges. Step 2: all three turn black, one undo step. Step 3: it becomes checked and C loses its "left out" mark. Step 4: the properties show the grooved boards' fields and, separately, the wood sheets' fields (thickness, finish, grain direction, cutlist checkbox); changing the wood sheet's thickness doesn't change the grooved boards.

## TC-grooved-board-06: Thickness can't be changed by a file

- **Steps**:
  1. Add a grooved board, then "Exportar" the scene to JSON.
  2. In the file, change the board's `"thickness"` to `15` and its `"width"` to `700`. Import the file.
  3. Select the board.
- **Expected**: Step 2: the file loads without errors. Step 3: Ancho 700 mm, but Espesor 3 mm and the board is as thin as before.

## TC-grooved-board-07: Save, reload, copy and paste

- **Steps**:
  1. Add a grooved board, set it to "Nogal", 900 × 300 mm, notes "Trasera".
  2. Reload the page.
  3. Copy it (Ctrl/⌘ + C) and paste it (Ctrl/⌘ + V).
  4. Duplicate the copy from the inspector actions.
- **Expected**: Step 2: the board is still there with "Nogal", 900 × 300 × 3 mm and "Trasera". Steps 3-4: each copy is a grooved board with the same color, size, thickness and notes.

## TC-grooved-board-08: In the cutlist

- **Preconditions**: one wood sheet "Lateral" 600 × 400 mm "Blanco" with "Con textura" on its left edge; one grooved board "Fondo" 600 × 400 mm "Blanco" with notes "Ranura 8 mm"; a second grooved board "Fondo" 600 × 400 mm "Blanco" with notes "Ranura 8 mm".
- **Steps**:
  1. Open "Lista de cortes".
  2. Uncheck "Agrupar piezas iguales".
  3. Close it, hide one "Fondo" and open it again (grouping on).
  4. Close it, show it again, uncheck "Incluir en la lista de cortes" on one "Fondo" and open it again.
  5. Close it, check it again, put both "Fondo" boards in a group, uncheck "Incluir el grupo en la lista de cortes" in the group's "Lista de cortes" section and open it again.
- **Expected**: Step 1: two rows: "Lateral" (Cantidad 1, Canto B1 "Sí") and "Fondo" with Cantidad 2, Base 600, Altura 400, Descripción "BLANCO - FONDO - RANURA 8 MM" and "No" in all four edge columns. "Piezas: 3". Step 2: three rows, each Cantidad 1. Step 3: "Fondo" has Cantidad 1, "Piezas: 2". Step 4: the same as step 3. Step 5: the group inspector shows the "Lista de cortes" section; only "Lateral" is listed, "Piezas: 1".

## TC-grooved-board-09: Not merged with a 3 mm wood sheet

- **Preconditions**: one wood sheet named "Pieza" 600 × 400 mm "Blanco", thickness 3 mm, "Dirección de la veta" Vertical; one grooved board named "Pieza" 600 × 400 mm "Blanco".
- **Steps**:
  1. Open "Lista de cortes" ("Agrupar piezas iguales" checked).
  2. Open "Tableros".
- **Expected**: Step 1: two rows, each Cantidad 1 (they look the same, but they aren't merged). Step 2: two groups: "Blanco · 3 mm" (the wood sheet) and "Tablero ranurado · Blanco · 3 mm" (the grooved board), each "0,5 tableros", each with its own half board; "Tableros necesarios: 1".

## TC-grooved-board-10: In the boards layout

- **Preconditions**: one wood sheet 600 × 400 mm "Blanco" 15 mm; one grooved board "Fondo" 600 × 400 mm "Blanco".
- **Steps**:
  1. Open "Tableros".
  2. Hover the grooved board's piece.
  3. Close it, rotate the grooved board 90° on Z in the inspector and open "Tableros" again.
- **Expected**: Step 1: "Tableros necesarios: 1"; first "Blanco · 15 mm", then "Tablero ranurado · Blanco · 3 mm" with "0,5 tableros · 11 % aprovechado" and "Tablero 1 (medio) · 1 pieza · 89 % libre" (it's cut from the 2440 × 1850 mm grooved board, see TC-boards-24). The grooved board's piece reads "600 × 400" and "Fondo" and is laid with its 400 mm side along the board's length (horizontal in the drawing), so it's taller than wide, like a wood sheet with vertical grain. Step 2: the tooltip reads "BLANCO - FONDO (600 × 400 mm)". Step 3: the piece now reads "400 × 600" (Base and Altura follow the scene), but it lies on the board as before: its 400 mm side (its own Alto, unrotated) along the board's length, taller than wide.
