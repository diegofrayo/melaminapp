# Cutlist

Manual test cases for the cutlist (`MLM-52`): the "Lista de cortes" button in the bottom toolbar, the cutlist modal (rows, columns, order, empty state, joining narrow pieces (`MLM-75`), grouping, skipping pieces, excluded pieces at the end), the "Notas" field of the wood sheet inspector (not shown in the cutlist since round 5), the "Servicios" field and column (`MLM-78`), and the "Copiar" (TSV) and "Descargar CSV" exports with their "Plantilla" (`MLM-78`). Code: `src/features/editor-toolbar/components/cutlist-*.tsx`, `src/features/editor-toolbar/utils/cutlist*.ts`, `src/features/editor-3d/objects/wood-sheet/wood-sheet.text-area-field.tsx`. Specs: `docs/specs/cutlist.md`, `docs/specs/wood-sheet-textures.md`, `docs/specs/editor-layout.md` ("Bottom toolbar").

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open, and the sheets of each case have different sizes, so each one is its own row even with "Agrupar piezas iguales" checked (grouping is tested in TC-cutlist-15 and 16), and none smaller than 150 × 150 mm and than 60 × 120 mm, so "Unir piezas pequeñas" doesn't join them (joining is tested in TC-cutlist-26 to 32, with the rule of `MLM-84`). The joining cases (TC-cutlist-26 to 32) assume "Corte de sierra" set to 4 mm for both board types in "Tableros" (the default is 20 mm since `MLM-83`), unless they set it themselves. Since `MLM-78` the modal columns are Color, Cantidad, Base, Altura, Descripción, Servicios, Rotar and the four edge columns (Canto B1 = left, Canto B2 = right, Canto A1 = top, Canto A2 = bottom, with Sí/No). The cases written before `MLM-78` (TC-cutlist-01 to 32) that copy or download assume the footer's "Plantilla" is set to "Madecentro legacy", whose exports drop Servicios, add Mueble after Color and use B1, B2, A1, A2 with 1/empty; the "Madecentro optimizador" template is tested in TC-cutlist-35 and later.

## TC-cutlist-01: Button, modal and empty state

- **Preconditions**: a new, empty scene.
- **Steps**:
  1. Look at the bottom bar under the 3D view.
  2. Click "Lista de cortes".
  3. Press Esc. Open it again and click the dark backdrop. Open it again and click "Cerrar".
- **Expected**: Step 1: right after "Notas" there's a button with a table icon (a grid) and the label "Lista de cortes". Step 2: a modal titled "Lista de cortes" opens with "No hay tableros visibles en la escena.", a footer reading "Piezas: 0 · Medidas en milímetros.", and the buttons "Copiar" and "Descargar CSV" disabled and "Cerrar" enabled. Step 3: each action closes the modal.

## TC-cutlist-02: Columns and values

- **Preconditions**: a scene with one wood sheet named "Lateral izquierdo", finish "Nogal", width 600 mm, height 400 mm, thickness 15 mm, "Dirección de la veta" Horizontal, notes "Canto delgado", "Con textura" on for the left and top edges only (so B1 and A1 read "Sí").
- **Steps**:
  1. Open "Lista de cortes".
- **Expected**: Step 1: the header reads exactly Color, Cantidad, Base, Altura, Descripción, Servicios, Rotar, Canto B1, Canto B2, Canto A1, Canto A2 (no Mueble, Espesor, Notas or Dirección veta); the row reads "Nogal", 1, 600, 400, "NOGAL - LATERAL IZQUIERDO - CANTO DELGADO - L1 A1" (no category, so it starts with the finish), (empty Servicios), "Sí" in Rotar (grain Horizontal, `MLM-84`), "Sí", "No", "Sí", "No"; Cantidad, Base and Altura are right-aligned; "Unir piezas pequeñas" and then "Agrupar piezas iguales" are checked at the bottom left; the footer reads "Piezas: 1 · Medidas en milímetros."; "Copiar" and "Descargar CSV" are enabled.

## TC-cutlist-03: Only visible wood sheets

- **Preconditions**: a scene with three wood sheets (A, B, C), a telescopic rail, a shape, a measuring tape, a text and a guide line.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, hide sheet B with its eye button in the objects list, and open it again.
  3. Close it, show B again, and open it again.
- **Expected**: Step 1: exactly three rows (A, B, C); the rail, shape, tape, text and guide line aren't listed. Step 2: only A and C, "Piezas: 2". Step 3: A, B and C again.

## TC-cutlist-04: Order follows the objects list

- **Preconditions**: a category "Cocina" with a group "Mueble alto" (sheets G1, G2) and an ungrouped sheet K1; at the root, a group "Mesa" (sheet M1) and an ungrouped sheet R1.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, drag G2 above G1 inside "Mueble alto" in the objects list, and open it again.
- **Expected**: Step 1: rows in this order: G1, G2, K1, M1, R1 (the same order as the objects list read top to bottom). Step 2: G2, G1, K1, M1, R1.

## TC-cutlist-05: Sizes are rounded millimeters

- **Steps**:
  1. Add a wood sheet and resize it with the handles in the 3D view to an arbitrary size, then type a thickness of 18 in the inspector.
  2. Open "Lista de cortes".
- **Expected**: Step 2: Base and Altura are whole numbers of millimeters (no decimals) matching the inspector values rounded; there's no Espesor column.

## TC-cutlist-06: Wood sheet notes field

- **Preconditions**: a scene with two wood sheets (A, B) and a telescopic rail.
- **Steps**:
  1. Select A, click its "Notas" field and type "mango grande" (the letters M and G are editor shortcuts), then press Backspace once.
  2. Click empty space, then press Ctrl/⌘ + Z once.
  3. Press Ctrl/⌘ + Shift + Z (redo).
  4. Select the rail. Then select A and B together.
  5. Type a note in A, then open "Lista de cortes".
- **Expected**: Step 1: the field reads "mango grand"; moving mode doesn't toggle and the sheet isn't deleted. Step 2: the whole note typed in step 1 disappears in one undo step. Step 3: it comes back. Step 4: the rail's inspector has no "Notas" field, and neither does the inspector for several sheets. Step 5: there's no Notas column; the note appears, uppercased, inside A's Descripción.

## TC-cutlist-07: Notes are saved and loaded

- **Preconditions**: signed in, a saved cloud project with a wood sheet whose notes are "Revisar veta".
- **Steps**:
  1. Reload the page.
  2. Export the scene (download JSON), clear the scene with "Nuevo", and import the downloaded file.
  3. Save the project, open it in another tab.
  4. Import a scene JSON exported before this change (wood sheets without a `notes` prop).
- **Expected**: Steps 1–3: the sheet's "Notas" field shows "Revisar veta". Step 4: the scene loads without errors; its sheets have an empty "Notas" field.

## TC-cutlist-08: Copy as TSV

- **Preconditions**: two visible white wood sheets of different sizes; one named `Puerta, "grande"`, the other "Repisa".
- **Steps**:
  1. Open "Lista de cortes" and click "Copiar".
  2. Wait 2 seconds.
  3. Paste into an empty Google Sheets (or Excel) sheet at A1.
- **Expected**: Step 1: the button shows a check icon and "Copiado". Step 2: it goes back to "Copiar". Step 3: three rows (header + two pieces) over eleven columns A–K: Color, Mueble, Cantidad, Base, Altura, Descripción, Rotar, B1, B2, A1, A2 (no "Canto" prefix); the edge cells hold 1 for a textured edge and are empty otherwise; Color reads "Blanco", Mueble and Rotar are empty (both sheets have the default Vertical grain); the description shows `BLANCO - PUERTA, "GRANDE"` in a single cell, with accents intact ("Descripción").

## TC-cutlist-09: Download CSV

- **Preconditions**: the same sheets as TC-cutlist-08.
- **Steps**:
  1. Signed out (scene not saved as a project): open "Lista de cortes" and click "Descargar CSV".
  2. Signed in, in a saved project named "Cocina Ana": click "Descargar CSV".
  3. Open the file from step 2 in Excel (double-click) and in Google Sheets (File → Import).
- **Expected**: Step 1: a file named `lista-de-cortes.csv` downloads. Step 2: a file named `Cocina Ana-lista-de-cortes.csv` downloads. Step 3: the same eleven columns as the copy (with the empty Mueble right after Color), header + one row per piece; accents (e.g. "Descripción") show correctly; the edge columns hold 1 or nothing; `BLANCO - PUERTA, "GRANDE"` stays in one cell with its quotes. Note: Excel in a locale that uses `;` as list separator may put everything in column A; the import in Google Sheets is the reference.

## TC-cutlist-10: Modal with many pieces

- **Preconditions**: a scene with 40+ visible wood sheets of different sizes (copy/paste a sheet and resize the copies), some with long names.
- **Steps**:
  1. Open "Lista de cortes" and scroll the table down and right.
  2. Resize the window to 1280x800 and open it again.
- **Expected**: Step 1: the modal fits the window; the table scrolls inside it while the title, the header row (sticky) and the footer buttons stay visible. Step 2: same; the table scrolls horizontally if the columns don't fit, and the page itself doesn't scroll.

## TC-cutlist-11: Skip a single sheet

- **Preconditions**: three visible wood sheets A, B, C, ungrouped.
- **Steps**:
  1. Select B and look at the end of its inspector.
  2. Uncheck "Incluir en la lista de cortes" and open "Lista de cortes".
  3. Close it and look at B's row in the objects list; hover the small icon.
  4. Press Ctrl/⌘ + Z, then open "Lista de cortes".
  5. Select a telescopic rail, a shape and a text, one by one.
- **Expected**: Step 1: an "Incluir en la lista de cortes" checkbox, checked. Step 2: A and C, then a heading row "Excluidas de la lista de cortes" and B in a lighter color (since MLM-74, see TC-cutlist-22); "Piezas: 2"; "Copiar" and the CSV contain only A and C. Step 3: B's row has a muted list-with-X icon before the eye button; its tooltip reads "Excluido de la lista de cortes"; A and C have no icon. Step 4: the checkbox is checked again, the icon is gone and B is back in the cutlist. Step 5: none of their inspectors has the checkbox.

## TC-cutlist-12: Several sheets (mixed state)

- **Preconditions**: wood sheets A, B, C; B excluded (TC-cutlist-11 step 2).
- **Steps**:
  1. Select A, B and C (box selection or Ctrl/⌘ + click in the list).
  2. Click the checkbox.
  3. Click it again.
  4. Press Ctrl/⌘ + Z.
- **Expected**: Step 1: the multiple inspector shows "Incluir en la lista de cortes" in the indeterminate state (a dash). Step 2: it becomes checked; the three are in the cutlist and no list row has the icon. Step 3: unchecked; the three rows show the icon, and the cutlist shows only the "Excluidas de la lista de cortes" section with A, B and C in a lighter color (export buttons disabled, "Piezas: 0"). Step 4: back to all checked (one undo step).

## TC-cutlist-13: Skip a group (the group wins)

- **Preconditions**: a group "Mueble" with sheets G1, G2 and a telescopic rail; G2 excluded on its own; a group "Rieles" with only telescopic rails.
- **Steps**:
  1. Select "Mueble" (click its row in the objects list) and look at its inspector.
  2. Uncheck "Incluir el grupo en la lista de cortes", then open "Lista de cortes".
  3. Close it; look at the rows of "Mueble", G1 and G2 in the objects list.
  4. Check the group's box again and open "Lista de cortes".
  5. Select "Rieles".
  6. Press Ctrl/⌘ + Z until the group change is undone, one step at a time.
- **Expected**: Step 1: a "Lista de cortes" section with the checked checkbox "Incluir el grupo en la lista de cortes" (plus, under Propiedades, the sheets' own "Incluir en la lista de cortes" checkbox, indeterminate since G2 is excluded). Step 2: neither G1 nor G2 is among the included rows; both are in the lighter "Excluidas de la lista de cortes" section at the end. Step 3: the "Mueble" row and G2's row show the icon; G1's row doesn't. Step 4: G1 is back among the included rows, G2 is still in the excluded section. Step 5: no "Lista de cortes" section (no wood sheets). Step 6: each group checkbox change is one undo step.

## TC-cutlist-14: Skip flags are saved and copied

- **Preconditions**: signed in, a saved project with an excluded sheet S and an excluded group "Mueble".
- **Steps**:
  1. Reload the page.
  2. Copy S and "Mueble" (select, Ctrl/⌘ + C, Ctrl/⌘ + V) and duplicate S (Ctrl/⌘ + D).
  3. Group two included sheets (Ctrl/⌘ + G).
  4. Export the scene, start a new scene, import the file; also import a scene JSON exported before this change.
- **Expected**: Step 1: S and "Mueble" are still excluded (checkboxes unchecked, icons in the list). Step 2: the copies are excluded too. Step 3: the new group is included (checked). Step 4: the imported scene keeps every flag; the old file loads with every sheet and group included.

## TC-cutlist-15: Identical pieces are grouped (Cantidad)

- **Preconditions**: five visible white wood sheets of 600×400×15, vertical grain, no textured edges, none of them in a category, named "Mueble: Lateral", "Mueble: Lateral", "mueble: lateral", "Mueble: Repisa" and "Mueble: Lateral", only the last one with notes ("con perforaciones"); one sheet X of 600×400×15 with the "Nogal" finish; one sheet Y of 400×600×15 with horizontal grain; one sheet Z like the first five but with "Con textura" on its top edge; one sheet T like the first five but 18 mm thick; one sheet H like the first five but with horizontal grain.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, exclude one "Mueble: Lateral" from the cutlist (its checkbox) and hide the other one, and open it again.
- **Expected**: Step 1: "Agrupar piezas iguales" is checked; the first three sheets are one row: Color "Blanco", Cantidad 3, 600, 400, Descripción "BLANCO - MUEBLE: LATERAL" ("mueble: lateral" gives the same description, since it's uppercased); "Mueble: Repisa" and the one with notes are separate rows (different description); X, Y, Z, T and H are separate rows with Cantidad 1 (different finish, rotated size, different edges, different thickness, different grain; T and H look identical to the grouped row in the table, since thickness and grain aren't columns); "Piezas: 10". Step 2: that row has Cantidad 1; "Piezas: 8".

## TC-cutlist-16: Turn grouping off

- **Preconditions**: the scene of TC-cutlist-15 (before step 2).
- **Steps**:
  1. Open "Lista de cortes" and uncheck "Agrupar piezas iguales".
  2. Click "Copiar", paste into a spreadsheet; click "Descargar CSV" and open it.
  3. Check "Agrupar piezas iguales" again; click "Copiar" and paste.
  4. Uncheck it, close the modal and open it again.
- **Expected**: Step 1: one row per sheet (10 rows) in the objects list order, each with Cantidad 1 and its own Descripción; "Piezas: 10" (unchanged). Step 2: the clipboard and the CSV have the 10 rows with the export columns (Mueble after Color, Cantidad all 1). Step 3: back to the grouped rows (Cantidad 3 for the first one); the pasted data is grouped too. Step 4: the modal opens grouped again (the checkbox is checked).

## TC-cutlist-17: Color column

- **Preconditions**: three wood sheets of different sizes with the finishes "Blanco", "Gris perla" and "Roble natural"; an exported scene JSON in which one sheet's `props.color` was edited by hand to `#123456` (not one of the finishes).
- **Steps**:
  1. Open "Lista de cortes".
  2. Import the edited JSON and open "Lista de cortes" again.
- **Expected**: Step 1: Color is the first column and reads "Blanco", "Gris perla" and "Roble natural" (the names of the inspector's finish picker). Step 2: the edited sheet's Color reads `#123456`.

## TC-cutlist-18: Description format

- **Preconditions**: categories "Cocina" and "Closet"; wood sheets of different sizes:
  - S1 "Estructura: Lateral", ungrouped in "Cocina", "Roble natural", notes "Some notes", "Con textura" on all four edges;
  - S2 "Repisa", ungrouped with no category, "Blanco", no notes, "Con textura" only on the left edge;
  - S3 "Puertas: Puerta: izquierda", in a group "Puertas" inside "Closet", "Negro", notes on two lines ("abre" / "hacia fuera"), "Con textura" on the right and bottom edges;
  - S4 "Fondo:", in a group "Mesa" with no category, "Gris perla", no notes, no textured edges.
- **Steps**:
  1. Open "Lista de cortes".
  2. Click "Copiar" and paste into a spreadsheet.
- **Expected**: Step 1: the descriptions read S1 `COCINA - ROBLE NATURAL - ESTRUCTURA: LATERAL - SOME NOTES - L1 L2 A1 A2`; S2 `BLANCO - REPISA - L1` (no category, no empty slot); S3 `PUERTAS - NEGRO - PUERTAS: PUERTA: IZQUIERDA - ABRE HACIA FUERA - L2 A2` (the group's name, not its category, since `MLM-75`; the name isn't split at ":"; the notes are on one line); S4 `MESA - GRIS PERLA - FONDO:` (the group's name). The edge columns read Canto B1, Canto B2, Canto A1, Canto A2. Step 2: the same descriptions in the Descripción column.

## TC-cutlist-19: Rotated sheets (Base and Altura follow the scene)

- **Preconditions**: one wood sheet, width ("Ancho") 600, height ("Alto") 400, thickness 15, "Con textura" on its own left edge only, named "Prueba".
- **Steps**:
  1. Open "Lista de cortes" (no rotation).
  2. Rotate the sheet 90° in Z (it stands, 400 wide and 600 tall in the scene) and open the cutlist.
  3. Reset the rotation, rotate 90° in Y (side panel: 600 deep, 400 tall) and open the cutlist.
  4. Reset the rotation, rotate 90° in X and then 90° in Z (lying flat: 400 along X, 600 along Z) and open the cutlist.
  5. Look at the inspector's "Ancho" and "Alto" fields.
- **Expected**: Step 1: Base 600, Altura 400, B1 "Sí", A1 "No"; description ends in "L1". Step 2: Base 400, Altura 600; the textured edge moves to A1 ("Sí"), B1 "No"; description ends in "A1". Step 3: Base 600, Altura 400, B1 "Sí". Step 4: Base 400, Altura 600, A1 "Sí" (the bug: before the fix it showed Base 600, Altura 400). Step 5: the inspector still shows Ancho 600 and Alto 400 (unchanged by the rotation).

## TC-cutlist-20: Edge columns in the modal vs the exports

- **Preconditions**: one wood sheet (no rotation) with "Con textura" on its own left and top edges only.
- **Steps**:
  1. Open "Lista de cortes".
  2. Click "Copiar" and paste into a spreadsheet.
  3. Click "Descargar CSV" and open the file.
- **Expected**: Step 1: the edge headers read "Canto B1", "Canto B2", "Canto A1", "Canto A2", with "Sí", "No", "Sí", "No". Step 2: the headers read "B1", "B2", "A1", "A2" (no prefix), with 1, (empty), 1, (empty). Step 3: same as step 2.

## TC-cutlist-21: Category in the description (MLM-55)

- **Preconditions**: categories "Cocina" and "Baño"; two identical white sheets of 600×400×15 named "Repisa", no notes, no textured edges, one ungrouped in "Cocina" and one ungrouped in "Baño".
- **Steps**:
  1. Open "Lista de cortes" ("Agrupar piezas iguales" checked).
  2. Close it, rename the category "Baño" to "Baño principal" in the objects list, and open it again.
  3. Close it, drag the "Baño principal" sheet to the root of the objects list (out of any category), and open it again.
  4. Close it, drag it into "Cocina", and open it again.
- **Expected**: Step 1: two rows with Cantidad 1: `COCINA - BLANCO - REPISA` and `BAÑO - BLANCO - REPISA` (different categories aren't merged). Step 2: the second row reads `BAÑO PRINCIPAL - BLANCO - REPISA`. Step 3: it reads `BLANCO - REPISA`, still a separate row. Step 4: one row `COCINA - BLANCO - REPISA` with Cantidad 2.

## TC-cutlist-22: Excluded pieces at the end (MLM-74)

- **Preconditions**: four visible wood sheets of different sizes, ungrouped: A, B, C, D (in that order in the objects list); plus a group "G" with two identical white sheets of 500×300×15 named "Puerta" (no notes, no textured edges); everything included in the cutlist.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, uncheck "Incluir en la lista de cortes" on B and D, and open it again.
  3. Close it, uncheck "Incluir el grupo en la lista de cortes" on group "G", and open it again.
  4. Uncheck "Agrupar piezas iguales".
  5. Check it again, click "Copiar" and paste into a spreadsheet; click "Descargar CSV" and open the file.
  6. Close the modal and hide D with its eye button; open the modal again.
- **Expected**: Step 1: rows A, B, C, D and one "Puerta" row with Cantidad 2, all in the normal dark text; no "Excluidas de la lista de cortes" heading. Step 2: A, C and the "Puerta" row, then a full-width heading row "Excluidas de la lista de cortes", then B and D in a lighter gray text (all columns, including the "Sí"/"No" edges); "Piezas: 4". Step 3: A and C, then the heading, then B, the "Puerta" row (Cantidad 2) and D, in the objects list order, all lighter; "Piezas: 2". Step 4: the excluded section shows B, two "Puerta" rows with Cantidad 1, and D; "Piezas: 2" (unchanged). Step 5: the pasted rows and the CSV contain only A and C (no heading, no excluded pieces). Step 6: D isn't listed anywhere (hidden pieces never show, excluded or not).

## TC-cutlist-23: Excluded pieces never merge with included ones (MLM-74)

- **Preconditions**: three identical white sheets of 600×400×15 named "Repisa" (no notes, no textured edges), ungrouped, no category: R1, R2, R3.
- **Steps**:
  1. Uncheck "Incluir en la lista de cortes" on R3 and open "Lista de cortes" ("Agrupar piezas iguales" checked).
- **Expected**: Step 1: one dark row `BLANCO - REPISA` with Cantidad 2, then the heading "Excluidas de la lista de cortes" and one lighter row `BLANCO - REPISA` with Cantidad 1; "Piezas: 2".

## TC-cutlist-24: Only excluded pieces (MLM-74)

- **Preconditions**: two visible wood sheets A and B, ungrouped, both with "Incluir en la lista de cortes" unchecked.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, hide A and B with their eye buttons, and open it again.
- **Expected**: Step 1: no "No hay tableros visibles en la escena." message; the table shows its header, the heading row "Excluidas de la lista de cortes" and A and B in the lighter color; "Piezas: 0"; "Copiar" and "Descargar CSV" are disabled. Step 2: the empty message "No hay tableros visibles en la escena." with both export buttons disabled.

## TC-cutlist-25: Group name in the description (MLM-75)

- **Preconditions**: a category "Cocina" with a group "Mueble alto" (sheet G1 "Lateral") and an ungrouped sheet K1 "Repisa"; at the root, a group "Mesa" (sheet M1 "Tapa") and an ungrouped sheet R1 "Fondo". All white, no notes, no textured edges, different sizes.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, rename the group "Mueble alto" to "Alacena" in the objects list, and open it again.
  3. Close it, ungroup "Alacena" (G1 stays in "Cocina"), and open it again.
- **Expected**: Step 1: G1 `MUEBLE ALTO - BLANCO - LATERAL` (the group's name, not "COCINA"); K1 `COCINA - BLANCO - REPISA` (ungrouped: its category); M1 `MESA - BLANCO - TAPA`; R1 `BLANCO - FONDO` (no group nor category). Step 2: G1 reads `ALACENA - BLANCO - LATERAL`. Step 3: G1 reads `COCINA - BLANCO - LATERAL`.

## TC-cutlist-26: Strips are joined into one row (MLM-75)

- **Preconditions**: "Tableros" with the default melamine board size (2440 × 2150) and "Corte de sierra" set to 4 mm (the default is 20 mm since `MLM-83`). Four white 15 mm sheets, vertical grain, ungrouped, no category, listed in this order: P1 "Puerta" 600 × 800; S1 "Zócalo" 50 × 600 (Base 50, Altura 600); S2 "Relleno" 40 × 400; S3 "Tapajunta" 55 × 600, "Con textura" on its left edge.
- **Steps**:
  1. Open "Lista de cortes".
  2. Open "Tableros" and hover the block of strips.
- **Expected**: Step 1: "Unir piezas pequeñas" is checked. Two rows: P1, then one block row right after it (where S1 was): Cantidad 1, Base 153, Altura 600 (55 + 4 + 50 + 4 + 40 side by side, as long as the longest strip), Descripción `PIEZAS PEQUEÑAS: BLANCO - TAPAJUNTA - L1 (55 × 600) | BLANCO - ZÓCALO (50 × 600) | BLANCO - RELLENO (40 × 400)` (biggest strip first), and the four edge columns "No". The footer reads "Piezas: 4". Step 2: the block in the board has the same three strips and the same size (its chip reads the size as laid on the board).

## TC-cutlist-27: Turn joining off (MLM-75)

- **Preconditions**: the scene of TC-cutlist-26.
- **Steps**:
  1. Open "Lista de cortes" and uncheck "Unir piezas pequeñas".
  2. Click "Copiar" and paste into a spreadsheet.
  3. Check it again, click "Copiar" and paste it again.
  4. Uncheck it, close the modal and open it again.
- **Expected**: Step 1: four rows, P1, S1, S2, S3 in the objects list order, each with its own size and description; S3 shows Canto B1 "Sí"; "Piezas: 4" (unchanged). Step 2: the four rows. Step 3: the two rows of TC-cutlist-26 (the block row with B1..A2 empty). Step 4: "Unir piezas pequeñas" is checked again and the block row is back.

## TC-cutlist-28: Threshold and lone strips (MLM-75, rule changed in MLM-84)

- **Preconditions**: three white 15 mm sheets, vertical grain: A 60 × 500, B 59 × 500, C 600 × 800.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, change A to 100 × 100, and open it again.
- **Expected**: Step 1: three regular rows (A, B, C): A is at least 60 × 120, so it isn't small, and B is the only small piece, so it isn't joined. Step 2: two rows, C and a block of B and A (Base 59 + 4 + 100 = 163, Altura 500, B first since it's the longest), Descripción starting with "PIEZAS PEQUEÑAS: ".

## TC-cutlist-29: Strips of different colors, thicknesses or types aren't joined (MLM-75)

- **Preconditions**: strips of 50 × 600, vertical grain: W1 and W2 white 15 mm; N1 "Nogal" 15 mm; T1 white 18 mm; a grooved board G1 and a grooved board G2, both 50 × 600, white.
- **Steps**:
  1. Open "Lista de cortes".
- **Expected**: Step 1: one block of W1 + W2 (Base 104), N1 and T1 as regular rows (each alone in its group), and one block of G1 + G2 (Base 104 with a grooved board kerf of 4 mm; Base 120 with the default 20 mm). No block mixes them.

## TC-cutlist-30: Block size follows the board settings (MLM-75)

- **Preconditions**: the scene of TC-cutlist-26.
- **Steps**:
  1. Open "Tableros", set "Corte de sierra" to 10, close it and open "Lista de cortes".
  2. Close it, open "Tableros", set "Corte de sierra" back to 4, choose "Personalizado" and set "Ancho" to 120, close it and open "Lista de cortes".
- **Expected**: Step 1: the block row is Base 165 (55 + 10 + 50 + 10 + 40), Altura 600. Step 2: the block can't be wider than the 120 mm board: one block of S3 + S1 (Base 55 + 4 + 50 = 109, Altura 600; adding S2 would make it 153) and S2 as a regular row (40 × 400), matching the blocks drawn in "Tableros".

## TC-cutlist-31: Joining and grouping together (MLM-75)

- **Preconditions**: four white 15 mm strips, vertical grain, no category: two "Zócalo" 50 × 600 and two "Relleno" 50 × 600. Board width 2150 (default).
- **Steps**:
  1. Open "Lista de cortes".
  2. Uncheck "Agrupar piezas iguales".
  3. Check it again and uncheck "Unir piezas pequeñas".
- **Expected**: Step 1: one block row with the four strips (Base 50 × 4 + 4 × 3 = 212), Cantidad 1. Step 2: the same single block row. Step 3: two rows, "BLANCO - ZÓCALO" and "BLANCO - RELLENO", each with Cantidad 2. "Piezas: 4" in every step.

## TC-cutlist-32: Excluded strips are never joined (MLM-75)

- **Preconditions**: four white 15 mm small pieces of different sizes (e.g. 50 × 600, 40 × 500, 55 × 400, 30 × 300), vertical grain; the last two with "Incluir en la lista de cortes" unchecked.
- **Steps**:
  1. Open "Lista de cortes".
- **Expected**: Step 1: one block row with the first two strips; under "Excluidas de la lista de cortes", the other two as separate lighter rows (not joined). "Piezas: 2". "Copiar" exports only the block row.

## TC-cutlist-33: Servicios field in the inspectors (MLM-78)

- **Preconditions**: a scene with a wood sheet A and a grooved board G.
- **Steps**:
  1. Select A and look at its inspector.
  2. Type "Perforación bisagra" in "Servicios" and press Ctrl/⌘ + Z once.
  3. Type it again, select G and look at its inspector; type "Ranura" in its "Servicios".
  4. Select A and G together (Shift + click) and look at the inspector.
- **Expected**: Step 1: below "Notas" there's a "Servicios" textarea, empty, with the placeholder "Servicios que necesita esta pieza…", followed by the "Incluir en la lista de cortes" checkbox. Step 2: the field shows the text, and one undo clears all of it (the typing is one undo step). Step 3: G's inspector also has "Servicios" below "Notas"; it starts empty and keeps "Ranura". Step 4: no "Servicios" field in the multiple inspector (like "Notas").

## TC-cutlist-34: Servicios column in the modal and grouping (MLM-78)

- **Preconditions**: three white 600 × 400 × 15 sheets named "Lateral", vertical grain, no category, no notes, no textured edges: L1 and L2 with Servicios "Perforación bisagra", L3 with an empty Servicios; a sheet E 500 × 300 with Servicios "Ranura" and "Incluir en la lista de cortes" unchecked; a sheet M 450 × 300 with Servicios typed on two lines ("Ranura" Enter "Bisagra").
- **Steps**:
  1. Open "Lista de cortes".
  2. Uncheck "Agrupar piezas iguales".
- **Expected**: Step 1: a "Servicios" column right after "Descripción"; L1 and L2 are one row with Cantidad 2 and Servicios "Perforación bisagra"; L3 is its own row with an empty Servicios (same description, different services); M reads "Ranura Bisagra" on one line; the Descripción of every row doesn't include the services; E is under "Excluidas de la lista de cortes" with "Ranura" in the lighter color. Step 2: L1, L2 and L3 are three rows, each with its own Servicios. "Piezas: 4" in both steps.

## TC-cutlist-35: "Plantilla" select (MLM-78)

- **Preconditions**: a scene with at least one sheet; the cutlist modal never opened in this browser (or its saved choice cleared from the site data).
- **Steps**:
  1. Open "Lista de cortes" and look at the footer.
  2. Open the "Plantilla" select.
  3. Choose "Madecentro legacy", close the modal and open it again.
  4. Reload the page and open "Lista de cortes".
  5. Choose "Madecentro optimizador" and reload; open it again.
  6. Open "Lista de cortes" in a new empty scene.
- **Expected**: Step 1: between "Piezas: N · Medidas en milímetros." and "Copiar" there's a "Plantilla" label with a select reading "Madecentro optimizador"; the table columns are the modal's (Step 1 of TC-cutlist-02), whatever the template. Step 2: the options are "Madecentro optimizador" and "Madecentro legacy". Step 3: it reopens with "Madecentro legacy". Step 4: still "Madecentro legacy". Step 5: "Madecentro optimizador". Step 6: the empty message, the select is shown and "Copiar"/"Descargar CSV" are disabled.

## TC-cutlist-36: "Madecentro optimizador" export columns (MLM-78)

- **Preconditions**: a wood sheet "Lateral" in a group "Mueble alto", white, 600 × 400 × 15 lying as a front panel (no rotation), "Dirección de la veta" Vertical, "Con textura" on its top and left edges, Servicios "Perforación bisagra", notes "Canto delgado"; "Plantilla" set to "Madecentro optimizador".
- **Steps**:
  1. Open "Lista de cortes", click "Copiar" and paste into a spreadsheet.
  2. Click "Descargar CSV" and import the file into Google Sheets.
- **Expected**: Step 1: two rows (header + the piece) over ten columns A–J: Ancho (mm), Alto (mm), Cantidad, Descripción, Veta, Canto Superior, Canto Inferior, Canto Izquierdo, Canto Derecho, Servicios. The row reads 600, 400, 1, "MUEBLE ALTO - BLANCO - LATERAL - CANTO DELGADO - L1 A1" (the same description as the modal), "Vertical", "Blanco", (empty), "Blanco", (empty), "Perforación bisagra" (a textured edge holds the finish name, as in the legacy Color column; it read "EL COLOR" before the first `MLM-78` testing round). No Color, Mueble or Rotar column. Step 2: the file is named as in TC-cutlist-09, with the same ten columns and values; accents read correctly.

## TC-cutlist-37: Veta and Canto columns follow the placement (MLM-78)

- **Preconditions**: "Plantilla" set to "Madecentro optimizador"; sheet H 600 × 400 × 15, finish "Nogal", with "Dirección de la veta" Horizontal, "Con textura" on its bottom and right edges only; sheet R like H but white ("Blanco"), with vertical grain, all four edges textured, rotated 90° in X and 90° in Z (it lies flat, 400 along X and 600 along Z); a grooved board G 600 × 400.
- **Steps**:
  1. Open "Lista de cortes", click "Copiar" and paste into a spreadsheet.
- **Expected**: Step 1: H reads Veta "Horizontal", Canto Superior empty, Canto Inferior "Nogal", Canto Izquierdo empty, Canto Derecho "Nogal" (the same edges as Canto A2 and Canto B2 in the modal). R reads Ancho 400, Alto 600 and Veta "Horizontal" (its own height ends up along Ancho, so the grain swaps with the sizes), and all four Canto columns read "Blanco". G reads Veta "Vertical" and four empty Canto columns.

## TC-cutlist-38: "Madecentro legacy" export is unchanged (MLM-78)

- **Preconditions**: the scene of TC-cutlist-36; "Plantilla" set to "Madecentro legacy".
- **Steps**:
  1. Open "Lista de cortes", click "Copiar" and paste into a spreadsheet.
  2. Click "Descargar CSV" and open it.
- **Expected**: Steps 1 and 2: the same eleven columns as before `MLM-78` (Color, Mueble, Cantidad, Base, Altura, Descripción, Rotar, B1, B2, A1, A2): "Blanco", (empty), 1, 600, 400, the description, (empty), "1", (empty), "1", (empty). No Servicios column and no "Perforación bisagra" anywhere.

## TC-cutlist-39: Template applies to the grouped and joined rows (MLM-78)

- **Preconditions**: the scene of TC-cutlist-34; "Plantilla" set to "Madecentro optimizador".
- **Steps**:
  1. Open "Lista de cortes", click "Copiar" and paste.
  2. Uncheck "Agrupar piezas iguales", click "Copiar" and paste.
- **Expected**: Step 1: the pasted rows match the modal's included rows (L1 + L2 with Cantidad 2, L3, M), with their Servicios in the last column; E (excluded) isn't exported. Step 2: one row per included piece, Cantidad 1.

## TC-cutlist-40: Servicios of joined strips (MLM-75, MLM-78)

- **Preconditions**: four white 15 mm small pieces, vertical grain, different sizes up to 600 mm tall (e.g. 50 × 600, 40 × 500, 55 × 400, 30 × 300), with Servicios "Ranura", (empty), "Perforación" and (empty); default board settings.
- **Steps**:
  1. Open "Lista de cortes".
  2. Uncheck "Unir piezas pequeñas".
- **Expected**: Step 1: one block row whose Servicios reads "Ranura | Perforación" (in the order of its strips in the description, empty ones skipped). Step 2: four rows, each with its own Servicios (two of them empty).

## TC-cutlist-41: Servicios is saved, loaded and copied (MLM-78)

- **Preconditions**: signed in, a saved project with a wood sheet S (Servicios "Perforación bisagra") and a grooved board G (Servicios "Ranura"); a scene JSON exported before `MLM-78`.
- **Steps**:
  1. Reload the page and select S, then G.
  2. Copy S and paste it (Ctrl/⌘ + C, Ctrl/⌘ + V); duplicate G (Ctrl/⌘ + D).
  3. Export the scene to JSON and import it into a new scene.
  4. Import the old JSON.
- **Expected**: Step 1: both keep their Servicios. Step 2: the copies have the same Servicios. Step 3: the imported sheets keep their Servicios. Step 4: the old scene loads without errors, with every sheet and grooved board's Servicios empty.

## TC-cutlist-42: "Rotar" follows the grain direction (MLM-84)

- **Preconditions**: three white 15 mm wood sheets, ungrouped, no category: "Puerta" 600 × 800 with "Dirección de la veta" Horizontal; "Lateral" 560 × 720 with grain Vertical; "Repisa" 568 × 540 with grain Horizontal.
- **Steps**:
  1. Open "Lista de cortes".
  2. Close it, change "Lateral" to grain Horizontal and "Repisa" to grain Vertical, and open it again.
  3. Set "Plantilla" to "Madecentro legacy", click "Copiar" and paste into a spreadsheet.
  4. Click "Descargar" and open the file.
  5. Set "Plantilla" to "Madecentro optimizador" and click "Copiar".
- **Expected**: Step 1: "Rotar" reads "Sí" for "Puerta" and "Repisa", and is empty for "Lateral". Step 2: "Sí" for "Puerta" and "Lateral", empty for "Repisa". Step 3: the Rotar column (column G) holds "Sí" for the same two pieces and is empty for the third, with the accent intact. Step 4: the same values as step 3. Step 5: no Rotar column (the Veta column shows each piece's grain, as before).
