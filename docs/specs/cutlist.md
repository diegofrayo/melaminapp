# Cutlist

The cutlist (`MLM-52`) lists the scene's visible wood sheets as pieces to cut, in a modal opened from the "Lista de cortes" button of the bottom toolbar. It can be copied as TSV (to paste into a spreadsheet) and downloaded as CSV. It's read-only: every value comes from the sheets, edited in the inspector.

## Main files

- `src/features/editor-toolbar/components/cutlist-button.tsx`: `CutlistButton`, the bottom toolbar button (`GHOST` `SM`, `WOOD_SHEET` icon, since the icon catalog has no scissors/table icon and `src/components/primitive/` isn't edited here) and the `Modal` (`w-[72rem]`, `max-h-[85dvh]`) titled "Lista de cortes".
- `components/cutlist-content.tsx`: `CutlistContent`, the modal body. It reads the scene with `useSceneObjects`/`useSceneGroups`/`useSceneCategories`, builds the rows and the text table, and renders the table (or "No hay tableros visibles en la escena."), a footer with "Piezas: N · Medidas en milímetros.", "Copiar", "Descargar CSV" and "Cerrar". It's only mounted while the modal is open (Base UI unmounts the closed dialog), so the bottom toolbar doesn't re-render on every scene change.
- `components/cutlist-table.tsx`: `CutlistTable`, a native `<table>` (no table primitive) in a box that scrolls on both axes, with a sticky header row. Sizes are right-aligned with tabular numbers; notes wrap and keep their line breaks; the other columns don't wrap.
- `components/cutlist.content.ts` (key `cutlist`): every label, including the column headers, "Sí"/"No", the grain direction labels and the CSV file name suffix.
- `utils/cutlist.ts`: pure functions:
  - `getCutlistRows({ categories, groups, objects })` → `CutlistRow[]`.
  - `getCutlistTable({ labels, rows })` → `{ header, rows }` of strings, shared by the table and both exports.
  - `serializeCutlistCSV(table)` and `serializeCutlistTSV(table)`.
- `utils/get-export-file-name.ts`: `getExportFileName`, shared with the scene JSON export (`scene-actions.tsx`).

## Data flow

1. **Rows**: `getCutlistRows` orders the objects with `getObjectsTree` (`editor-3d/objects/objects-tree.ts`, exported from `~/features/editor-3d`, the same tree the objects list renders): each category (its groups' objects, then its ungrouped objects), then the groups and the ungrouped objects without a category. It keeps only `type === "wood-sheet"` objects with `isHidden === false`; rails, shapes, measuring tapes, texts and guide lines never appear.
2. **Columns** (in this order): Nombre (`name`), Ancho (`width`), Alto (`height`), Espesor (`thickness`), Notas (`props.notes`), Dirección veta (`grainDirection`: "Vertical"/"Horizontal"), Canto izq., Canto der., Canto sup., Canto inf. Sizes are millimeters rounded to integers. A canto is "Sí" when that edge is textured (`edges[edge].isTextured`, "Con textura" in the inspector) and "No" otherwise. Edges are named after the unrotated sheet, as in the inspector, so the "sup." edge of a rotated sheet may not be on top in the scene.
3. **Copy** ("Copiar"): `copyToClipboard(serializeCutlistTSV(table))`: header + rows, tab-separated, `\n` between rows; tabs and line breaks inside a cell (multi-line notes) become a space so each piece stays on one row. The button shows a check and "Copiado" for 2 s.
4. **Download** ("Descargar CSV"): `downloadTextFile` with a UTF-8 BOM + `serializeCutlistCSV(table)` (comma-separated, CRLF; cells containing `,`, `"` or a line break are quoted, with `"` doubled), `text/csv;charset=utf-8`. The file is `<project name>-lista-de-cortes.csv` (the name passed through `getExportFileName`), or `lista-de-cortes.csv` when the scene isn't a saved project. The page passes the project name as `exportFileName` to `EditorBottomToolbar`, like it does to `EditorToolbar`.
5. Both export buttons are disabled when there are no rows.

## Per-sheet notes

`WoodSheetProps.notes` (plain text, default `""`) is edited in the single wood sheet inspector ("Notas", `wood-sheet.notes-field.tsx`; see `wood-sheet-textures.md`) and shown in the Notas column. It's saved with the sheet (drafts, cloud projects, exported files) and parsed by `parseWoodSheetProps` (see `scene-file.md`).

## Extending

- A new column: add it to `CutlistRow` (if it needs new data), `CutlistTableLabels.columns`, `getCutlistTable` (header and cells, same position) and `cutlist.content.ts`. If it's numeric, update `NUMERIC_COLUMN_INDEXES` in `cutlist-table.tsx` (and `NOTES_COLUMN_INDEX` if the notes column moves).
- Another object type in the cutlist (e.g. shapes): widen `isVisibleWoodSheet` in `utils/cutlist.ts` and decide what the sheet-only columns (notes, grain, edges) show for it.
