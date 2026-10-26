# Boards layout

Manual test cases for the "Tableros" modal (`MLM-56`): the button in the bottom toolbar, the board settings (size presets, custom size, saw kerf) and how they're saved, the groups by color and thickness, the boards drawn with their pieces, half boards, and the pieces that don't fit. Code: `src/features/editor-toolbar/components/board*.tsx`, `src/features/editor-toolbar/utils/boards-layout.ts`, `src/features/editor-3d/objects/board-settings.ts`. Specs: `docs/specs/boards-layout.md`, `docs/specs/scene-file.md`, `docs/specs/cutlist.md`.

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open, and wood sheets with the default 15 mm thickness and "Blanco" finish. Boards are drawn lying down: their length (the grain) runs horizontally.

## TC-boards-01: Button, modal and empty state

- **Preconditions**: a new, empty scene.
- **Steps**:
  1. Look at the bottom bar under the 3D view.
  2. Click "Tableros".
  3. Press Esc. Open it again and click the dark backdrop. Open it again and click "Cerrar".
- **Expected**: Step 1: right after "Lista de cortes" there's a button with a dashboard-like icon (rectangles of different sizes) and the label "Tableros". Step 2: a modal titled "Tableros" opens with "Tamaño del tablero" showing "2800 × 2070 mm", "Corte de sierra" showing 4 mm, "Tableros necesarios: 0" on the right, "No hay tableros visibles en la escena.", the hint "Medidas en milímetros. La veta del tablero va a lo largo (horizontal en el dibujo) y las piezas no se rotan." and "Cerrar". There are no "Largo"/"Ancho" inputs. Step 3: each action closes the modal.

## TC-boards-02: One piece on one board

- **Preconditions**: one wood sheet named "Lateral", 600 × 400 mm, "Dirección de la veta" Horizontal, not rotated.
- **Steps**:
  1. Open "Tableros".
  2. Hover the piece.
- **Expected**: Step 1: "Tableros necesarios: 0,5"; a group "Blanco · 15 mm" with "0,5 tableros · 8 % aprovechado"; "Tablero 1 (medio) · 1 pieza · 92 % libre" and a grey half board (1400 × 2070, cut across the length) a bit taller than wide, half as wide as a full board would be, with a piece in its top left corner, a bit less than half of the half board's length wide, with the white wood texture and a light chip reading "600 × 400" and "Lateral". Step 2: a tooltip reads "BLANCO - LATERAL (600 × 400 mm)" (the cutlist description, then the size).

## TC-boards-03: Grain decides how a piece lies

- **Preconditions**: the scene of TC-boards-02.
- **Steps**:
  1. In the inspector, set "Dirección de la veta" to Vertical. Open "Tableros".
- **Expected**: Step 1: the piece still reads "600 × 400", but now it's taller than wide on the board (its 400 mm side runs along the board's length and its 600 mm side across it), because its grain must run along the board's length.

## TC-boards-04: Several boards, no overlaps, kerf between pieces

- **Preconditions**: 12 wood sheets, not rotated: 6 of 800 × 560 mm with grain Horizontal, and 6 of 560 × 720 mm with grain Vertical.
- **Steps**:
  1. Open "Tableros".
  2. Look closely at where two pieces meet.
- **Expected**: Step 1: "Tableros necesarios: 1,5"; the group reads "1,5 tableros · 59 % aprovechado"; "Tablero 1 · 9 piezas · 33 % libre" and "Tablero 2 (medio) · 3 piezas · 58 % libre", side by side, the second one as tall as the first and half as wide, with the 3 pieces in a column. Every piece is inside its board and no two pieces overlap; pieces are laid out in rows and columns that a saw could cut edge to edge. Step 2: there's a thin grey gap between neighbouring pieces (the 4 mm kerf), but pieces touch the board's top and left edges.

## TC-boards-05: Groups by color and thickness

- **Preconditions**: three 600 × 400 mm sheets: A "Blanco" 15 mm, B "Nogal" 15 mm, C "Blanco" 18 mm. In the objects list, A is above B, and B above C.
- **Steps**:
  1. Open "Tableros".
- **Expected**: Step 1: "Tableros necesarios: 1,5", and three groups in this order, each with "0,5 tableros", one half board and one piece: "Blanco · 15 mm" (A), "Nogal · 15 mm" (B), "Blanco · 18 mm" (C).

## TC-boards-06: Same pieces as the cutlist

- **Preconditions**: four sheets A, B, C, D and a telescopic rail, a shape and a measuring tape. B is hidden; C has "Incluir en la lista de cortes" unchecked; D is in a group with "Incluir el grupo en la lista de cortes" unchecked.
- **Steps**:
  1. Open "Tableros".
  2. Close it, show B, check "Incluir en la lista de cortes" on C and on D's group, and open it again.
- **Expected**: Step 1: only A is on the boards ("1 pieza"); the rail, shape and tape never appear. Step 2: A, B, C and D are on the boards ("4 piezas").

## TC-boards-07: Board size presets

- **Preconditions**: the scene of TC-boards-04.
- **Steps**:
  1. Open "Tableros" and open the "Tamaño del tablero" select.
  2. Choose "2440 × 1830 mm".
  3. Choose "2150 × 1830 mm".
  4. Choose "2800 × 2070 mm" again.
- **Expected**: Step 1: the options are "2800 × 2070 mm" (selected), "2440 × 1830 mm", "2150 × 1830 mm" and "Personalizado". Step 2: the boards get a bit narrower and shorter, the pieces are laid out again right away and the usage percentage goes up (fewer pieces fit per board, so the count may grow). Step 3: the same, with shorter boards. Step 4: back to the layout of step 1 of TC-boards-04.

## TC-boards-08: Custom size

- **Preconditions**: the scene of TC-boards-02.
- **Steps**:
  1. Open "Tableros", choose "Personalizado".
  2. Set "Largo" to 1000 and press Enter, then "Ancho" to 500 and press Enter.
  3. Set "Largo" to 2800 and "Ancho" to 2070.
  4. Try typing 0 in "Largo" and press Enter.
- **Expected**: Step 1: the select shows "Personalizado", and "Largo" (2800 mm) and "Ancho" (2070 mm) inputs appear between it and "Corte de sierra"; the layout doesn't change. Step 2: the board is drawn 2 times as long as it's tall, and the 600 × 400 piece fills most of it. Step 3: the select still shows "Personalizado" and the inputs stay. Step 4: the value becomes 1 (the minimum), not 0; with a 1 mm board the piece doesn't fit (see TC-boards-10).

## TC-boards-09: Saw kerf

- **Preconditions**: the scene of TC-boards-04.
- **Steps**:
  1. Open "Tableros", set "Corte de sierra" to 0 and press Enter.
  2. Set it to 40.
  3. Try a negative value.
- **Expected**: Step 1: the pieces touch each other (no grey gap between them). Step 2: wide grey gaps between neighbouring pieces, and the layout may need more boards. Step 3: it stays at 0.

## TC-boards-10: Pieces that don't fit

- **Preconditions**: two sheets: "Puerta" 3000 × 500 mm, grain Horizontal, and "Repisa" 600 × 400 mm.
- **Steps**:
  1. Open "Tableros".
  2. Choose "Personalizado" and set "Largo" to 3100.
- **Expected**: Step 1: one group "Blanco · 15 mm" with "0,5 tableros"; under its header, in red, "No caben en el tablero: Puerta (3000 × 500)"; the board, a half one, only has "Repisa"; "Tableros necesarios: 0,5". Step 2: the red line is gone and both pieces are on one half board cut along the length ("Tablero 1 (medio)", as long as a full board and half as tall), still "0,5".

## TC-boards-11: Rotated sheets

- **Preconditions**: one sheet 600 × 400 mm, grain Horizontal, rotated 90° on X so it lies flat (in the cutlist it reads Base 600, Altura 400).
- **Steps**:
  1. Open "Lista de cortes" and note Base and Altura, then open "Tableros".
- **Expected**: Step 1: the piece reads the same Base × Altura as in the cutlist and lies with its grain along the board's length, as in TC-boards-02.

## TC-boards-12: Settings are saved with the project

- **Preconditions**: signed in, a saved cloud project with a few sheets.
- **Steps**:
  1. Open "Tableros", choose "2440 × 1830 mm" and set "Corte de sierra" to 3. Close the modal.
  2. Look at the project status in the top bar.
  3. Reload the page and open "Tableros".
  4. Save the project, open it in another browser (or after clearing its local draft) and open "Tableros".
  5. Export the scene JSON and search it for `boardSettings`.
  6. Create a new scene ("Nueva escena") and open "Tableros".
  7. Import the exported JSON and open "Tableros".
- **Expected**: Step 2: the project shows unsaved changes. Steps 3 and 4: "2440 × 1830 mm" and 3 mm. Step 5: `"boardSettings": { "length": 2440, "width": 1830, "kerf": 3 }`. Step 6: back to "2800 × 2070 mm" and 4 mm. Step 7: "2440 × 1830 mm" and 3 mm again.

## TC-boards-13: Older scenes and undo

- **Preconditions**: a scene JSON exported before this change (no `boardSettings` field), or one with `"boardSettings": { "length": "abc", "kerf": 2 }`.
- **Steps**:
  1. Import the file and open "Tableros".
  2. Change the board size, close the modal and press Ctrl/⌘ + Z.
- **Expected**: Step 1: the file loads without errors; for the first file, "2800 × 2070 mm" and 4 mm; for the second, "2800 × 2070 mm" (the invalid length and the missing width get their defaults) and 2 mm. Step 2: undo doesn't change the board size (like the project notes, it isn't part of the undo history).

## TC-boards-14: Copy and paste between projects

- **Preconditions**: project P1 with board size "2440 × 1830 mm" and a sheet; project P2 with the default size.
- **Steps**:
  1. In P1, copy the sheet. In P2, paste it and open "Tableros".
- **Expected**: Step 1: P2 still uses "2800 × 2070 mm"; only the sheet was pasted.

## TC-boards-15: Settings controls line up and the size options open (regression)

- **Preconditions**: a scene with one wood sheet.
- **Steps**:
  1. Open "Tableros" and look at "Tamaño del tablero" and "Corte de sierra".
  2. Choose "Personalizado" and look at the four controls.
  3. Click the "Tamaño del tablero" select, then click its label.
  4. Select a wood sheet and open the "Dirección de la veta" select in the inspector.
- **Expected**: Step 1: both labels are on the same line and both boxes have the same height, with their tops and bottoms aligned. Step 2: "Largo", "Ancho" and "Corte de sierra" line up with the select the same way. Step 3: the list of sizes opens above the modal, below the select, and every option can be clicked; clicking the label focuses the select. Step 4: its options still open as before.

## TC-boards-16: Pieces show the wood texture of their finish

- **Preconditions**: four 600 × 400 mm sheets with the finishes "Blanco", "Roble natural", "Nogal" and "Negro"; the first two with grain Horizontal, the last two Vertical. A fifth "Roble natural" sheet of 2000 × 400 mm, grain Horizontal.
- **Steps**:
  1. Look at the sheets in the 3D view, then open "Tableros".
  2. Compare each piece with its sheet in the 3D view.
  3. Look at the grain of every piece.
  4. Look at the labels of the "Nogal" and "Negro" pieces.
  5. Hover a piece.
  6. Make the modal narrower by shrinking the browser window to 1280 px wide, then back.
- **Expected**: Step 2: each piece has the wood grain tinted with its finish color, like the 3D sheet: light grain on "Blanco", warm brown on "Roble natural", dark brown on "Nogal", nearly black on "Negro" (no flat light blue pieces anymore). Step 3: on every piece, vertical grain ones included, the grain lines run horizontally (along the board's length); the 2000 mm piece shows about 3 repeats of the grain pattern along its length, the 600 mm ones about one; the grain isn't stretched or squashed. Step 4: the size and name are dark text on a light, slightly translucent chip, readable on the dark finishes. Step 5: the piece gets a blue outline and the tooltip shows its description. Step 6: the texture scales with the board, with no gaps or seams inside a piece.

## TC-boards-17: Half boards

- **Steps**:
  1. Add one sheet "Larga" of 2000 × 400 mm, grain Horizontal, and open "Tableros".
  2. Change it to 1200 × 1500 mm and open "Tableros".
  3. Change it to 2500 × 1500 mm and open "Tableros".
  4. Change it to 2000 × 1500 mm and open "Tableros".
  5. With the 2000 × 1500 sheet, add a second sheet of 600 × 400 mm (same finish and thickness) and open "Tableros".
- **Expected**: Step 1: it doesn't fit in a half cut across the length (1400 mm long), so it's on a half cut along it: "Tablero 1 (medio)", as wide as a full board and half as tall (2800 × 1035), "0,5 tableros · 28 % aprovechado", "Tableros necesarios: 0,5". Step 2: a half cut across the length: as tall as a full board and half as wide (1400 × 2070), "0,5 tableros · 62 % aprovechado". Step 3: it fits in neither half, so the board stays whole: "Tablero 1" without "(medio)", "1 tablero · 65 % aprovechado", "Tableros necesarios: 1". Step 4: it uses more than half of the board (52 %), so the board stays whole: "1 tablero · 52 % aprovechado". Step 5: both pieces are on one whole board: "1 tablero".

## TC-boards-18: Free space of each board

- **Preconditions**: the scene of TC-boards-04.
- **Steps**:
  1. Open "Tableros" and read the title above each board.
  2. Set "Corte de sierra" to 0, then back to 4.
  3. Delete any three of the six 560 × 720 sheets and open "Tableros" again.
- **Expected**: Step 1: "Tablero 1 · 9 piezas · 33 % libre" and "Tablero 2 (medio) · 3 piezas · 58 % libre" (the half board's free space is over its own, half, area). Step 2: the percentages don't change (the kerf only moves the pieces apart; the pieces' area is the same). Step 3: one board, "Tablero 1 · 9 piezas · 33 % libre"; the group reads "1 tablero · 67 % aprovechado" (free and used add up to 100 %, up to rounding).
