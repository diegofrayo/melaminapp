# Cutlist

Manual test cases for the cutlist (`MLM-52`): the "Lista de cortes" button in the bottom toolbar, the cutlist modal (rows, columns, order, empty state), the "Notas" field of the wood sheet inspector, and the "Copiar" (TSV) and "Descargar CSV" exports. Code: `src/features/editor-toolbar/components/cutlist-*.tsx`, `src/features/editor-toolbar/utils/cutlist.ts`, `src/features/editor-3d/objects/wood-sheet/wood-sheet.notes-field.tsx`. Specs: `docs/specs/cutlist.md`, `docs/specs/wood-sheet-textures.md`, `docs/specs/editor-layout.md` ("Bottom toolbar").

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open.

## TC-cutlist-01: Button, modal and empty state

- **Preconditions**: a new, empty scene.
- **Steps**:
  1. Look at the bottom bar under the 3D view.
  2. Click "Lista de cortes".
  3. Press Esc. Open it again and click the dark backdrop. Open it again and click "Cerrar".
- **Expected**: Step 1: right after "Notas" there's a button with a table icon (a grid) and the label "Lista de cortes". Step 2: a modal titled "Lista de cortes" opens with "No hay tableros visibles en la escena.", a footer reading "Piezas: 0 · Medidas en milímetros.", and the buttons "Copiar" and "Descargar CSV" disabled and "Cerrar" enabled. Step 3: each action closes the modal.

## TC-cutlist-02: Columns and values

- **Preconditions**: a scene with one wood sheet named "Lateral izquierdo", width 600 mm, height 400 mm, thickness 15 mm, "Dirección de la veta" Horizontal, "Con textura" on for the left and top edges only.
- **Steps**:
  1. Select the sheet, type "Canto delgado" in its "Notas" field (below "Cantos").
  2. Click empty space to clear the selection and open "Lista de cortes".
- **Expected**: Step 1: the "Notas" textarea shows the text. Step 2: the header reads Nombre, Ancho, Alto, Espesor, Notas, Dirección veta, Canto izq., Canto der., Canto sup., Canto inf.; the row reads "Lateral izquierdo", 600, 400, 15, "Canto delgado", "Horizontal", "Sí", "No", "Sí", "No"; the three sizes are right-aligned; the footer reads "Piezas: 1 · Medidas en milímetros."; "Copiar" and "Descargar CSV" are enabled.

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
- **Expected**: Step 2: Ancho, Alto and Espesor are whole numbers of millimeters (no decimals) matching the inspector values rounded, and Espesor is 18.

## TC-cutlist-06: Wood sheet notes field

- **Preconditions**: a scene with two wood sheets (A, B) and a telescopic rail.
- **Steps**:
  1. Select A, click its "Notas" field and type "mango grande" (the letters M and G are editor shortcuts), then press Backspace once.
  2. Click empty space, then press Ctrl/⌘ + Z once.
  3. Press Ctrl/⌘ + Shift + Z (redo).
  4. Select the rail. Then select A and B together.
  5. Type several lines in A's notes (Enter between them), then open "Lista de cortes".
- **Expected**: Step 1: the field reads "mango grand"; moving mode doesn't toggle and the sheet isn't deleted. Step 2: the whole note typed in step 1 disappears in one undo step. Step 3: it comes back. Step 4: the rail's inspector has no "Notas" field, and neither does the inspector for several sheets. Step 5: A's notes show in the Notas column with their line breaks; the row grows taller and the other cells stay on one line.

## TC-cutlist-07: Notes are saved and loaded

- **Preconditions**: signed in, a saved cloud project with a wood sheet whose notes are "Revisar veta".
- **Steps**:
  1. Reload the page.
  2. Export the scene (download JSON), clear the scene with "Nuevo", and import the downloaded file.
  3. Save the project, open it in another tab.
  4. Import a scene JSON exported before this change (wood sheets without a `notes` prop).
- **Expected**: Steps 1–3: the sheet's "Notas" field and the cutlist show "Revisar veta". Step 4: the scene loads without errors; its sheets have an empty "Notas" field and an empty Notas column.

## TC-cutlist-08: Copy as TSV

- **Preconditions**: two visible wood sheets; one named `Puerta, "grande"` with notes on two lines ("línea 1", "línea 2").
- **Steps**:
  1. Open "Lista de cortes" and click "Copiar".
  2. Wait 2 seconds.
  3. Paste into an empty Google Sheets (or Excel) sheet at A1.
- **Expected**: Step 1: the button shows a check icon and "Copiado". Step 2: it goes back to "Copiar". Step 3: three rows (header + two pieces) over ten columns A–J; the name shows `Puerta, "grande"` in a single cell, and the notes show "línea 1 línea 2" in a single cell (line breaks become a space), with accents intact.

## TC-cutlist-09: Download CSV

- **Preconditions**: the same sheets as TC-cutlist-08.
- **Steps**:
  1. Signed out (scene not saved as a project): open "Lista de cortes" and click "Descargar CSV".
  2. Signed in, in a saved project named "Cocina Ana": click "Descargar CSV".
  3. Open the file from step 2 in Excel (double-click) and in Google Sheets (File → Import).
- **Expected**: Step 1: a file named `lista-de-cortes.csv` downloads. Step 2: a file named `Cocina Ana-lista-de-cortes.csv` downloads. Step 3: ten columns, header + one row per piece; accents (e.g. "Dirección veta", "Sí") show correctly; `Puerta, "grande"` stays in one cell with its quotes; the two-line notes stay in one cell (with the line break). Note: Excel in a locale that uses `;` as list separator may put everything in column A; the import in Google Sheets is the reference.

## TC-cutlist-10: Modal with many pieces

- **Preconditions**: a scene with 40+ visible wood sheets (copy/paste a sheet repeatedly), some with long notes.
- **Steps**:
  1. Open "Lista de cortes" and scroll the table down and right.
  2. Resize the window to 1280x800 and open it again.
- **Expected**: Step 1: the modal fits the window; the table scrolls inside it while the title, the header row (sticky) and the footer buttons stay visible. Step 2: same; the table scrolls horizontally if the columns don't fit, and the page itself doesn't scroll.
