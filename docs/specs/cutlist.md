# Cutlist

The cutlist (`MLM-52`) lists the scene's visible wood sheets as pieces to cut, in a modal opened from the "Lista de cortes" button of the bottom toolbar. It can be copied as TSV (to paste into a spreadsheet) and downloaded as CSV. It's read-only: every value comes from the sheets, edited in the inspector.

## Main files

- `src/features/editor-toolbar/components/cutlist-button.tsx`: `CutlistButton`, the bottom toolbar button (`GHOST` `SM`, `TABLE` icon) and the `Modal` (`w-[72rem]`, `max-h-[85dvh]`) titled "Lista de cortes".
- `components/cutlist-content.tsx`: `CutlistContent`, the modal body. It reads the scene with `useSceneObjects`/`useSceneGroups`/`useSceneCategories`, builds the rows and the text table, and renders the table (or "No hay tableros visibles en la escena."), a footer with "Piezas: N · Medidas en milímetros.", "Copiar", "Descargar CSV" and "Cerrar". It's only mounted while the modal is open (Base UI unmounts the closed dialog), so the bottom toolbar doesn't re-render on every scene change.
- `components/cutlist-table.tsx`: `CutlistTable`, a native `<table>` (no table primitive) in a box that scrolls on both axes, with a sticky header row. Cantidad and the sizes are right-aligned with tabular numbers; notes wrap and keep their line breaks; the other columns don't wrap.
- `components/cutlist.content.ts` (key `cutlist`): every label, including the column headers, "Sí"/"No", the grain direction labels and the CSV file name suffix.
- `utils/cutlist.ts`: pure functions:
  - `getCutlistRows({ categories, groups, objects })` → `CutlistRow[]`, one per piece (`quantity: 1`).
  - `groupCutlistRows(rows)` → the rows with identical pieces merged (see "Grouping").
  - `getCutlistTable({ labels, rows })` → `{ header, rows }` of strings, shared by the table and both exports.
  - `serializeCutlistCSV(table)` and `serializeCutlistTSV(table)`.
- `utils/get-export-file-name.ts`: `getExportFileName`, shared with the scene JSON export (`scene-actions.tsx`).

## Data flow

1. **Rows**: `getCutlistRows` orders the objects with `getObjectsTree` (`editor-3d/objects/objects-tree.ts`, exported from `~/features/editor-3d`, the same tree the objects list renders): each category (its groups' objects, then its ungrouped objects), then the groups and the ungrouped objects without a category. It keeps only `type === "wood-sheet"` objects with `isHidden === false` that aren't left out of the cutlist (see "Skipping pieces" below); rails, shapes, measuring tapes, texts and guide lines never appear.
2. **Grouping**: with "Agrupar piezas iguales" checked (the default, reset every time the modal opens: local state in `CutlistContent`), `groupCutlistRows` merges identical pieces into one row. Pieces are identical when their sizes (rounded mm, as shown), grain direction, the four edges and the finish color (`props.color`, compared lowercased; not a column) match; names and notes don't need to. A merged row keeps the first piece's id and position in the order above, its `quantity` is the number of pieces, its name lists each distinct name joined with ", ", and its notes each distinct non-empty note joined with " / ". A rotated piece (600×400 vertical vs 400×600 horizontal) is a different row. Unchecked, the table shows one row per piece, each with Cantidad 1. The footer's "Piezas: N" counts pieces, so it's the same in both modes.
3. **Columns** (in this order): Nombre (`name`), Cantidad (`quantity`), Ancho (`width`), Alto (`height`), Espesor (`thickness`), Notas (`props.notes`), Dirección veta (`grainDirection`: "Vertical"/"Horizontal"), Canto izq., Canto der., Canto sup., Canto inf. Sizes are millimeters rounded to integers. A canto is "Sí" when that edge is textured (`edges[edge].isTextured`, "Con textura" in the inspector) and "No" otherwise. Edges are named after the unrotated sheet, as in the inspector, so the "sup." edge of a rotated sheet may not be on top in the scene.
4. **Copy** ("Copiar"): `copyToClipboard(serializeCutlistTSV(table))`: header + rows, tab-separated, `\n` between rows; tabs and line breaks inside a cell (multi-line notes) become a space so each piece stays on one row. The button shows a check and "Copiado" for 2 s.
5. **Download** ("Descargar CSV"): `downloadTextFile` with a UTF-8 BOM + `serializeCutlistCSV(table)` (comma-separated, CRLF; cells containing `,`, `"` or a line break are quoted, with `"` doubled), `text/csv;charset=utf-8`. The file is `<project name>-lista-de-cortes.csv` (the name passed through `getExportFileName`), or `lista-de-cortes.csv` when the scene isn't a saved project. The page passes the project name as `exportFileName` to `EditorBottomToolbar`, like it does to `EditorToolbar`.
6. Both exports use the table as shown (grouped or not). Both buttons are disabled when there are no rows.

## Per-sheet notes

`WoodSheetProps.notes` (plain text, default `""`) is edited in the single wood sheet inspector ("Notas", `wood-sheet.notes-field.tsx`; see `wood-sheet-textures.md`) and shown in the Notas column. It's saved with the sheet (drafts, cloud projects, exported files) and parsed by `parseWoodSheetProps` (see `scene-file.md`).

## Skipping pieces

Everything is in the cutlist by default. Two flags, both `false` by default and both parsed with that default (so older scenes load with everything included), leave pieces out:

- `WoodSheetProps.isExcludedFromCutlist`: the sheet's own flag. Edited with the "Incluir en la lista de cortes" `Checkbox` (checked = included) in the single wood sheet inspector, and in the multiple wood sheets inspector, where it's checked/unchecked when the sheets agree and indeterminate when they differ; clicking it sets all of them (`updateObjectsProps`, one undo step; clicking while indeterminate includes them all).
- `SceneGroup.isExcludedFromCutlist`: the group's flag, edited with "Incluir el grupo en la lista de cortes" in a "Lista de cortes" section of the group inspector (`editor-panel/components/group-cutlist-section.tsx`, shown only when the group has at least one wood sheet) through `editorCommands.setGroupExcludedFromCutlist(groupId, value)` (calls `recordChange()`). New groups start included; copies (copy/paste, duplicate) keep the flag. Parsed in `parseGroups` (`scene-file.ts`).

Rule (`isExcludedFromCutlist` in `utils/cutlist.ts`): **the group wins**. A sheet is left out when its own flag is on, or when it's in a group whose flag is on, whatever its own flag says. Left-out sheets aren't listed at all: not in the table, the "Piezas" count, the TSV or the CSV.

In the objects list, rows of sheets and groups whose **own** flag is on show `CutlistExcludedMark` (`editor-panel/components/cutlist-excluded-mark.tsx`): a muted `CUTLIST_EXCLUDED` icon (lucide `ListX`) before the visibility button, with the tooltip "Excluido de la lista de cortes". Sheets inside an excluded group don't get their own mark; the group row shows it.

The `Checkbox` primitive (`src/components/primitive/checkbox/`) wraps Base UI's `Checkbox` with its label (`checked`, `indeterminate`, `label`, `onCheckedChange`).

## Extending

- A new column: add it to `CutlistRow` (if it needs new data, and to `getPieceKey`/`mergeRows` if it should decide or combine merged pieces), `CutlistTableLabels.columns`, `getCutlistTable` (header and cells, same position) and `cutlist.content.ts`. If it's numeric, update `NUMERIC_COLUMN_INDEXES` in `cutlist-table.tsx` (and `NOTES_COLUMN_INDEX` if the notes column moves).
- Another object type in the cutlist (e.g. shapes): widen `isVisibleWoodSheet` in `utils/cutlist.ts` and decide what the sheet-only columns (notes, grain, edges) show for it.
