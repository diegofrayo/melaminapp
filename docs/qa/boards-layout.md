# Boards layout

Manual test cases for the "Tableros" modal (`MLM-56`): the button in the bottom toolbar, the board settings (size presets, custom size, saw kerf) and how they're saved, the groups by color and thickness, the boards drawn with their pieces, half boards, the pieces that don't fit, and the small pieces (strips) joined into blocks (`MLM-57`; rule changed in `MLM-84`). Code: `src/features/editor-toolbar/components/board*.tsx`, `src/features/editor-toolbar/utils/boards-layout*.ts`, `src/features/editor-3d/objects/board-settings.ts`. Specs: `docs/specs/boards-layout.md`, `docs/specs/scene-file.md`, `docs/specs/cutlist.md`.

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open, wood sheets with the default 15 mm thickness and "Blanco" finish, and "Corte de sierra" set to 4 mm in each board type's block (the default is 20 mm since `MLM-83`; the layout numbers below were measured with 4 mm). Cases that check the defaults (a new scene, "Nueva escena", an imported file) say so. Boards are drawn lying down: their length (the grain) runs horizontally.

## TC-boards-01: Button, modal and empty state

- **Preconditions**: a new, empty scene.
- **Steps**:
  1. Look at the bottom bar under the 3D view.
  2. Click "Tableros".
  3. Press Esc. Open it again and click the dark backdrop. Open it again and click "Cerrar".
- **Expected**: Step 1: right after "Lista de cortes" there's a button with a dashboard-like icon (rectangles of different sizes) and the label "Tableros". Step 2: a modal titled "Tableros" opens with one settings block titled "Tablero de melamina" (no "Tablero ranurado" block), with "Tamaño" showing "2440 × 2150 mm" and "Corte de sierra" showing 20 mm, "Tableros necesarios: 0" on the right, "No hay tableros visibles en la escena.", the hint "Medidas en milímetros. La veta del tablero va a lo largo (horizontal en el dibujo) y las piezas no se rotan." and "Cerrar". There are no "Largo"/"Ancho" inputs. Step 3: each action closes the modal.

## TC-boards-02: One piece on one board

- **Preconditions**: one wood sheet named "Lateral", 600 × 400 mm, "Dirección de la veta" Horizontal, not rotated.
- **Steps**:
  1. Open "Tableros".
  2. Hover the piece.
- **Expected**: Step 1: "Tableros necesarios: 0,5"; a group "Blanco · 15 mm" with "0,5 tableros · 9 % aprovechado"; "Tablero 1 (medio) · 1 pieza · 91 % libre" and a grey half board (1220 × 2150, cut across the length) clearly taller than wide, half as wide as a full board would be, with a piece in its top left corner, a bit less than half of the half board's length wide, with the white wood texture and a light chip reading "600 × 400" and "Lateral". Step 2: a tooltip reads "BLANCO - LATERAL (600 × 400 mm)" (the cutlist description, then the size).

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
- **Expected**: Step 1: "Tableros necesarios: 1,5"; the group reads "1,5 tableros · 65 % aprovechado"; "Tablero 1 · 9 piezas · 26 % libre" and "Tablero 2 (medio) · 3 piezas · 54 % libre", side by side, the second one as tall as the first and half as wide, with the 3 pieces in a column. Every piece is inside its board and no two pieces overlap; pieces are laid out in rows and columns that a saw could cut edge to edge. Step 2: there's a thin grey gap between neighbouring pieces (the 4 mm kerf), but pieces touch the board's top and left edges.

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
  1. Open "Tableros" and open the "Tamaño" select of "Tablero de melamina".
  2. Choose "2800 × 2070 mm".
  3. Choose "2440 × 1830 mm".
  4. Choose "2150 × 1830 mm".
  5. Choose "2440 × 2150 mm" again.
- **Expected**: Step 1: the options are "2440 × 2150 mm" (selected), "2800 × 2070 mm", "2440 × 1830 mm", "2150 × 1830 mm" and "Personalizado". Step 2: the boards get longer and a bit narrower and the pieces are laid out again right away: "1,5 tableros · 59 % aprovechado". Step 3: the boards are as long as in step 1 but narrower: "1,5 tableros · 76 % aprovechado". Step 4: shorter boards, and the pieces now need two whole boards: "2 tableros · 65 % aprovechado". Step 5: back to the layout of step 1 of TC-boards-04.

## TC-boards-08: Custom size

- **Preconditions**: the scene of TC-boards-02.
- **Steps**:
  1. Open "Tableros", choose "Personalizado".
  2. Set "Largo" to 1000 and press Enter, then "Ancho" to 500 and press Enter.
  3. Set "Largo" to 2440 and "Ancho" to 2150.
  4. Try typing 0 in "Largo" and press Enter.
- **Expected**: Step 1: the select shows "Personalizado", and "Largo" (2440 mm) and "Ancho" (2150 mm) inputs appear between it and "Corte de sierra"; the layout doesn't change. Step 2: the board is drawn 2 times as long as it's tall, and the 600 × 400 piece fills most of it. Step 3: the select still shows "Personalizado" and the inputs stay. Step 4: the value becomes 1 (the minimum), not 0; with a 1 mm board the piece doesn't fit (see TC-boards-10).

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
- **Expected**: Step 2: the project shows unsaved changes. Steps 3 and 4: "2440 × 1830 mm" and 3 mm. Step 5: `"boardSettings": { "length": 2440, "width": 1830, "kerf": 3, "groovedBoard": { "length": 2440, "width": 1850, "kerf": 4 } }`. Step 6: back to "2440 × 2150 mm" and 20 mm (the default). Step 7: "2440 × 1830 mm" and 3 mm again.

## TC-boards-13: Older scenes and undo

- **Preconditions**: a scene JSON exported before this change (no `boardSettings` field), or one with `"boardSettings": { "length": "abc", "kerf": 2 }`.
- **Steps**:
  1. Import the file and open "Tableros".
  2. Change the board size, close the modal and press Ctrl/⌘ + Z.
- **Expected**: Step 1: the file loads without errors; for the first file, "2440 × 2150 mm" and 20 mm (the default); for the second, "2440 × 2150 mm" (the invalid length and the missing width get their defaults) and 2 mm. Step 2: undo doesn't change the board size (like the project notes, it isn't part of the undo history).

## TC-boards-14: Copy and paste between projects

- **Preconditions**: project P1 with board size "2440 × 1830 mm" and a sheet; project P2 with the default size.
- **Steps**:
  1. In P1, copy the sheet. In P2, paste it and open "Tableros".
- **Expected**: Step 1: P2 still uses "2440 × 2150 mm"; only the sheet was pasted.

## TC-boards-15: Settings controls line up and the size options open (regression)

- **Preconditions**: a scene with one wood sheet.
- **Steps**:
  1. Open "Tableros" and look at "Tamaño" and "Corte de sierra".
  2. Choose "Personalizado" and look at the four controls.
  3. Click the "Tamaño" select, then click its label.
  4. Select a wood sheet and open the "Dirección de la veta" select in the inspector.
- **Expected**: Step 1: both labels are on the same line and both boxes have the same height, with their tops and bottoms aligned. Step 2: "Largo", "Ancho" and "Corte de sierra" line up with the select the same way. Step 3: the list of sizes opens above the modal, below the select, and every option can be clicked; clicking the label focuses the select. Step 4: its options still open as before.

## TC-boards-16: One flat color per piece size (`MLM-84`)

- **Preconditions**: five sheets, grain Horizontal, not rotated: "A" and "B" 600 × 400 mm "Blanco"; "C" 400 × 600 mm "Blanco"; "D" 600 × 400 mm "Nogal"; "E" 500 × 300 mm "Blanco".
- **Steps**:
  1. Open "Tableros" and look at the pieces of both groups ("Blanco · 15 mm" and "Nogal · 15 mm").
  2. Look at the labels of the pieces.
  3. Hover a piece.
  4. Close the modal, change "E" to 600 × 400 mm and open "Tableros" again.
  5. Make the modal narrower by shrinking the browser window to 1280 px wide, then back.
- **Expected**: Step 1: no piece shows the wood grain or its finish color (the "Nogal" piece isn't brown); each piece has a flat pastel color and a thin dark border. "A" and "B" have the same color, and "D", in the other group, has that same color too (same 600 × 400). "C" (400 × 600) and "E" (500 × 300) each have a different color, clearly distinguishable from the others. Step 2: the size and name are dark text on a light chip, readable on every color. Step 3: the piece gets a blue outline and the tooltip shows its description. Step 4: "E" now has the color of "A", "B" and "D". Step 5: the colors scale with the board, with no gaps inside a piece.

## TC-boards-17: Half boards

- **Steps**:
  1. Add one sheet "Larga" of 2000 × 400 mm, grain Horizontal, and open "Tableros".
  2. Change it to 1200 × 1500 mm and open "Tableros".
  3. Change it to 2400 × 1500 mm and open "Tableros".
  4. Change it to 2000 × 1500 mm and open "Tableros".
  5. With the 2000 × 1500 sheet, add a second sheet of 600 × 400 mm (same finish and thickness) and open "Tableros".
- **Expected**: Step 1: it doesn't fit in a half cut across the length (1220 mm long), so it's on a half cut along it: "Tablero 1 (medio)", as wide as a full board and half as tall (2440 × 1075), "0,5 tableros · 30 % aprovechado", "Tableros necesarios: 0,5". Step 2: a half cut across the length: as tall as a full board and half as wide (1220 × 2150), "0,5 tableros · 69 % aprovechado". Step 3: it fits in neither half, so the board stays whole: "Tablero 1" without "(medio)", "1 tablero · 69 % aprovechado", "Tableros necesarios: 1". Step 4: it uses more than half of the board (57 %), so the board stays whole: "1 tablero · 57 % aprovechado". Step 5: both pieces are on one whole board: "1 tablero".

## TC-boards-18: Free space of each board

- **Preconditions**: the scene of TC-boards-04.
- **Steps**:
  1. Open "Tableros" and read the title above each board.
  2. Set "Corte de sierra" to 0, then back to 4.
  3. Delete any three of the six 560 × 720 sheets and open "Tableros" again.
- **Expected**: Step 1: "Tablero 1 · 9 piezas · 26 % libre" and "Tablero 2 (medio) · 3 piezas · 54 % libre" (the half board's free space is over its own, half, area). Step 2: the percentages don't change (the kerf only moves the pieces apart; the pieces' area is the same). Step 3: one board, "Tablero 1 · 9 piezas · 26 % libre"; the group reads "1 tablero · 74 % aprovechado" (free and used add up to 100 %, up to rounding).

## TC-boards-19: Small pieces are joined into one block

- **Preconditions**: four wood sheets, grain Horizontal, not rotated, no category: "Tira" 600 × 55 mm, "Zócalo A" 600 × 50 mm, "Zócalo B" 450 × 50 mm and "Lateral" 600 × 70 mm.
- **Steps**:
  1. Open "Tableros" and look at the board.
  2. Hover the block, then hover "Lateral".
  3. Look closely inside the block.
  4. Set "Corte de sierra" to 0, then back to 4.
  5. Close the modal and open "Lista de cortes".
- **Expected**: Step 1: "Tableros necesarios: 0,5", "0,5 tableros · 5 % aprovechado", "Tablero 1 (medio) · 4 piezas · 95 % libre". In the top left corner there's one block whose chip reads "600 × 163" and "3 piezas" (no name); "Lateral" (600 × 70: at least 60 × 500, so not small) is a separate piece on its right, reading "600 × 70" and "Lateral". Step 2: the whole block gets one blue outline and its tooltip lists one strip per line: "BLANCO - TIRA (600 × 55 mm)", "BLANCO - ZÓCALO A (600 × 50 mm)", "BLANCO - ZÓCALO B (450 × 50 mm)"; "Lateral" shows its usual one-line tooltip. Step 3: the three strips are stacked from top to bottom (55 mm one first), each with its own thin border and the flat color of its own size (three different colors, since the three sizes differ; `MLM-84`), with a thin grey gap (the kerf) between them; the shortest strip (450 mm) leaves a grey area on its right inside the block. Step 4: with 0 the block reads "600 × 155" and its strips touch; with 4 it's back to "600 × 163". Step 5: the cutlist still lists the four pieces on their own rows ("Piezas: 4").

## TC-boards-20: Grain decides how strips are stacked

- **Preconditions**: four wood sheets, not rotated: "V1" 600 × 50 mm and "V2" 600 × 40 mm with grain Vertical, "H1" 600 × 50 mm and "H2" 500 × 50 mm with grain Horizontal.
- **Steps**:
  1. Open "Tableros" and look at the board.
  2. Hover each block.
- **Expected**: Step 1: "Tablero 1 (medio) · 4 piezas · 96 % libre" with two blocks: at the top, "600 × 104" · "2 piezas" with H1 and H2 stacked one above the other (H2 shorter, grey on its right); below it, "94 × 600" · "2 piezas" with V1 and V2 side by side, standing up (their grain runs along the board's length, horizontally). Step 2: the first lists "BLANCO - H1 (600 × 50 mm)" and "BLANCO - H2 (500 × 50 mm)"; the second "BLANCO - V1 (600 × 50 mm)" and "BLANCO - V2 (600 × 40 mm)".

## TC-boards-21: A block never exceeds the board

- **Preconditions**: six wood sheets of 400 × 60 mm, grain Horizontal, not rotated.
- **Steps**:
  1. Open "Tableros", choose "Personalizado" and set "Ancho" to 300.
  2. Set "Ancho" back to 2150 (or pick "2440 × 2150 mm").
- **Expected**: Step 1: four strips (4 × 60 + 3 × 4 = 252 mm) fill the 296 mm usable width (300 - 4), so there are two blocks: "400 × 252" · "4 piezas" and, on its right, "400 × 124" · "2 piezas". "Tablero 1 (medio) · 6 piezas · 61 % libre", "0,5 tableros · 39 % aprovechado". Step 2: all six strips are in one block, "400 × 380" · "6 piezas".

## TC-boards-22: A single strip, and a strip too long for the board

- **Preconditions**: two wood sheets, grain Horizontal, not rotated: "Tira" 600 × 50 mm and "Larga" 3000 × 50 mm.
- **Steps**:
  1. Open "Tableros".
- **Expected**: Step 1: "Larga" isn't on the board; the group shows "No caben en el tablero: Larga (3000 × 50)" in red. "Tira" is drawn as a regular piece reading "600 × 50" and "Tira" (no "1 piezas"), its tooltip "BLANCO - TIRA (600 × 50 mm)". "Tablero 1 (medio) · 1 pieza · 99 % libre".

## TC-boards-23: Strips of different finishes or thicknesses aren't joined

- **Preconditions**: the scene of TC-boards-19, plus a sheet "Tira nogal" 600 × 50 mm with finish "Nogal" and a sheet "Tira 18" 600 × 50 mm, 18 mm thick, "Blanco".
- **Steps**:
  1. Open "Tableros".
- **Expected**: Step 1: the "Blanco · 15 mm" group is the same as in TC-boards-19 (one block of 3 pieces). "Tira nogal" is alone in the "Nogal · 15 mm" group and "Tira 18" alone in "Blanco · 18 mm", each drawn as a regular piece with its name.

## TC-boards-24: Grooved board settings only show with grooved boards

- **Preconditions**: a new scene (default board settings) with one wood sheet "Lateral" 600 × 400 mm "Blanco" 15 mm, no grooved boards.
- **Steps**:
  1. Open "Tableros".
  2. Close it, add a grooved board "Fondo" 600 × 400 mm "Blanco" and open "Tableros" again.
  3. Close it, hide "Fondo" (or uncheck its "Incluir en la lista de cortes") and open "Tableros".
- **Expected**: Step 1: only the "Tablero de melamina" block, as before this change. Step 2: a second block titled "Tablero ranurado" appears on the right of the first one, with "Tamaño" showing "2440 × 1850 mm" and "Corte de sierra" 20 mm (the default); its labels and boxes line up with the first block's. Opening its "Tamaño" select shows "2440 × 1850 mm" (selected) and "Personalizado". The group "Tablero ranurado · Blanco · 3 mm" reads "0,5 tableros · 11 % aprovechado" and "Tablero 1 (medio) · 1 pieza · 89 % libre". Step 3: the "Tablero ranurado" block is gone again.

## TC-boards-25: Each board type has its own size and kerf

- **Preconditions**: the scene of step 2 of TC-boards-24 ("Lateral" and "Fondo").
- **Steps**:
  1. Open "Tableros". In "Tablero de melamina", choose "2150 × 1830 mm".
  2. In "Tablero ranurado", choose "Personalizado" and set "Largo" 1000 and "Ancho" 800.
  3. In "Tablero ranurado", set "Corte de sierra" to 10.
  4. In "Tablero de melamina", set "Corte de sierra" to 0.
  5. In "Tablero ranurado", choose "2440 × 1850 mm".
- **Expected**: Step 1: only the "Blanco · 15 mm" group changes (its half board becomes 1075 × 1830); the "Tablero ranurado" group stays as in TC-boards-24 and its block still shows "2440 × 1850 mm". Step 2: only the grooved board group changes: "0,5 tableros · 60 % aprovechado", "Fondo" on a half board of 500 × 800 mm, filling most of it; "Largo" and "Ancho" inputs appear only in the "Tablero ranurado" block, and the melamine block still shows "2150 × 1830 mm". Step 3: the grooved board inputs show 10 mm and the melamine kerf stays 20 mm. Step 4: the melamine kerf shows 0 and the grooved board kerf stays 10. Step 5: the grooved board inputs disappear and its group is back to the layout of TC-boards-24.

## TC-boards-26: Grooved board settings are saved, reset and loaded from older scenes

- **Preconditions**: signed in, a saved cloud project with the scene of TC-boards-24 step 2; and a scene JSON exported before this change (its `boardSettings` has no `groovedBoard`, e.g. `{ "length": 2440, "width": 1830, "kerf": 3 }`) that has a grooved board.
- **Steps**:
  1. Open "Tableros"; set "Tablero ranurado" to "Personalizado", "Largo" 2000, "Ancho" 1000, "Corte de sierra" 2. Close the modal.
  2. Reload the page and open "Tableros".
  3. Export the scene JSON and search it for `groovedBoard`.
  4. Create a new scene ("Nueva escena"), add a grooved board and open "Tableros".
  5. Import the JSON from step 3 and open "Tableros".
  6. Import the older JSON and open "Tableros".
  7. Change the grooved board size, close the modal and press Ctrl/⌘ + Z.
- **Expected**: Step 1: the project shows unsaved changes. Step 2: "Tablero ranurado" shows "Personalizado" with 2000, 1000 and 2 mm; the melamine block is unchanged. Step 3: `"groovedBoard": { "length": 2000, "width": 1000, "kerf": 2 }` inside `boardSettings`, next to the melamine `length`, `width` and `kerf`. Step 4: both blocks are back to their defaults ("2440 × 2150 mm" and "2440 × 1850 mm", 20 mm each). Step 5: the values of step 2 again. Step 6: the file loads without errors; "Tablero de melamina" shows "2440 × 1830 mm" and 3 mm (as saved), "Tablero ranurado" its defaults "2440 × 1850 mm" and 20 mm. Step 7: undo doesn't change the grooved board size.

## TC-boards-27: Default saw kerf of 20 mm (`MLM-83`)

- **Preconditions**: signed in; an existing cloud project saved before `MLM-83` with at least one sheet, whose "Corte de sierra" was never changed (it was saved with 4 mm).
- **Steps**:
  1. Create a new scene ("Nueva escena"), add two wood sheets of 600 × 400 mm and a grooved board of 600 × 400 mm, and open "Tableros".
  2. Look at the gap between the two wood sheets on their board.
  3. Set the melamine "Corte de sierra" to 4, close the modal, click "Nueva escena" and open "Tableros" again (add a grooved board if the block doesn't show).
  4. Import a scene JSON whose `boardSettings` has no `kerf` and no `groovedBoard` (e.g. `{ "length": 2440, "width": 2150 }`) and that has a grooved board, then open "Tableros".
  5. Open the older cloud project from the preconditions and open "Tableros".
- **Expected**: Step 1: "Corte de sierra" shows 20 mm in both "Tablero de melamina" and "Tablero ranurado". Step 2: a clearly visible grey gap (20 mm, five times the old 4 mm) between neighbouring pieces; pieces still touch the board's top and left edges. Step 3: both blocks are back to 20 mm. Step 4: both blocks show 20 mm. Step 5 (regression): the project keeps its saved 4 mm in both blocks; nothing is migrated to 20.

## TC-boards-28: Board size labels and edge trim (`MLM-84`)

- **Preconditions**: a new scene (default board settings, kerf 20 mm) with one wood sheet "Lateral" 600 × 400 mm, grain Horizontal, not rotated.
- **Steps**:
  1. Open "Tableros" and look below and to the right of the board.
  2. Set the melamine "Corte de sierra" to 4.
  3. Close the modal, add a sheet "Larga" 2420 × 600 mm and a sheet "Muy larga" 2430 × 600 mm, both grain Horizontal, set the kerf back to 20 and open "Tableros".
  4. Choose "Personalizado" with "Largo" 2000 and "Ancho" 1000.
  5. Add a grooved board and look at the "Tablero ranurado" group's board.
- **Expected**: Step 1: "Tablero 1 (medio)", a 1220 × 2150 half board. Under it, centered: "1220 - 20 = 1200"; on its right, rotated to read from bottom to top and centered on the board's height: "2150 - 20 = 2130". A dashed line runs a short way in from the board's right and bottom edges (the trim); "Lateral" touches the top and left edges. Step 2: the labels read "1220 - 4 = 1216" and "2150 - 4 = 2146", and the dashed line moves closer to the edges. Step 3: "Tablero 1 (medio) · 2 piezas", a 2440 × 1075 half board with "Larga" and "Lateral" below it ("2440 - 20 = 2420" under it, "1075 - 20 = 1055" on its right); "Muy larga" is listed in red under "No caben en el tablero:" (2430 is longer than the 2420 usable length). Step 4: a 1000 × 1000 half board with "Lateral" ("1000 - 20 = 980" under it and on its right); "Larga" and "Muy larga" are both listed under "No caben en el tablero:". Step 5: the grooved board shows its own labels with its own size and kerf (e.g. "1850 - 20 = 1830" on its right for a full board). In every step, full and half boards of a group keep the same scale, and the labels never overlap the next board.

## TC-boards-29: Which pieces are small (`MLM-84`)

- **Preconditions**: eight wood sheets, grain Horizontal, not rotated, no category: "Taco 1" and "Taco 2" 100 × 100 mm; "Taco 3" 140 × 140 mm; "Listón" 300 × 100 mm; "Tira" 600 × 60 mm; "Cuadro" 150 × 150 mm; "Larguero" 500 × 60 mm; "Fina" 59 × 600 mm.
- **Steps**:
  1. Open "Tableros" and look at the board.
  2. Hover the block.
  3. Close the modal and open "Lista de cortes".
  4. Uncheck "Unir piezas pequeñas".
- **Expected**: Step 1: "Tablero 1 (medio) · 8 piezas · 93 % libre". In the top left corner, one block "300 × 452" · "4 piezas" with Listón, Taco 3, Taco 1 and Taco 2 stacked from top to bottom (each smaller than 150 × 150 and not 60 × 500). "Tira" (600 × 60), "Cuadro" (150 × 150) and "Larguero" (500 × 60) are regular pieces with their names (exactly at the limits, so not small). "Fina" (59 × 600) is small but the only one stacked the other way, so it stays a regular piece. Step 2: the tooltip lists "BLANCO - LISTÓN (300 × 100 mm)", "BLANCO - TACO 3 (140 × 140 mm)", "BLANCO - TACO 1 (100 × 100 mm)" and "BLANCO - TACO 2 (100 × 100 mm)", one per line. Step 3: the footer checkbox reads "Unir piezas pequeñas" and is checked; one block row whose Descripción starts with "PIEZAS PEQUEÑAS: " and lists the four pieces; the other four pieces are regular rows; "Piezas: 8". Step 4: eight regular rows, "Piezas: 8".
