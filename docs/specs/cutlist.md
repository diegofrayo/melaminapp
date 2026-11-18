# Cutlist

The cutlist (`MLM-52`) lists the scene's visible wood sheets and grooved boards (`MLM-61`, see `grooved-board.md`) as pieces to cut, in a modal opened from the "Lista de cortes" button of the bottom toolbar. It can be copied as TSV (to paste into a spreadsheet) and downloaded as CSV, in the format of one of the export templates (`MLM-78`, see "Export templates"). It's read-only: every value comes from the sheets, edited in the inspector.

## Main files

- `src/features/editor-toolbar/components/cutlist-button.tsx`: `CutlistButton`, the bottom toolbar button (`GHOST` `SM`, `TABLE` icon) and the `Modal` (`w-[72rem]`, `max-h-[85dvh]`) titled "Lista de cortes".
- `components/cutlist-content.tsx`: `CutlistContent`, the modal body. It reads the scene with `useSceneObjects`/`useSceneGroups`/`useSceneCategories`, builds the rows and the text table, and renders the table (or "No hay tableros visibles en la escena."), a footer with the "Unir piezas pequeñas" and "Agrupar piezas iguales" checkboxes, "Piezas: N · Medidas en milímetros.", the "Plantilla" select, "Copiar", "Descargar CSV" and "Cerrar". It's only mounted while the modal is open (Base UI unmounts the closed dialog), so the bottom toolbar doesn't re-render on every scene change.
- `components/cutlist-table.tsx`: `CutlistTable`, a native `<table>` (no table primitive) in a box that scrolls on both axes, with a sticky header row. Its `excluded` prop (heading, row ids and cells) adds the excluded pieces at the end (see "Excluded pieces in the modal"). Columns come from `table.columns` (keys are the column ids); numeric ones (Cantidad, Base, Altura) are right-aligned with tabular numbers; Descripción and Servicios wrap; the other columns don't wrap.
- `components/cutlist-template-select.tsx`: `CutlistTemplateSelect`, the "Plantilla" label and `Select` (options from `CUTLIST_TEMPLATES`, names from `cutlist.content.ts`).
- `components/cutlist.content.ts` (key `cutlist`): every label, including the column headers of the modal and of each template, "Sí"/"No", "Vertical"/"Horizontal", the template names and the CSV file name suffix.
- `hooks/use-cutlist-table-labels.ts`: `useCutlistTableLabels()`, the `CutlistTableLabels` read from `cutlist.content.ts`.
- `utils/cutlist.ts`: pure functions:
  - `getCutlistRows({ categories, groups, objects })` → `CutlistRow[]`, one per included piece (`quantity: 1`).
  - `getExcludedCutlistRows({ categories, groups, objects })` → the same for the visible pieces left out of the cutlist (`MLM-74`), in the same order.
  - Both build on `getVisibleCutlistPieces` (`utils/cutlist-pieces.ts`): the visible pieces in the objects list order, each with its category name and `isExcluded` (the "group wins" rule, `isExcludedFromCutlist`).
  - `groupCutlistRows(rows)` → the rows with identical pieces merged (see "Grouping").
  - `joinCutlistStrips({ rows, settings, stripsLabel })` (`utils/cutlist-strips.ts`, `MLM-75`) → the rows with the small pieces joined into blocks (see "Small pieces").
- `utils/cutlist-table.ts` (split from `cutlist.ts` in `MLM-78`): the text table:
  - `CUTLIST_TEMPLATES` (`"madecentro-optimizador"`, the default, and `"madecentro-legacy"`), `CutlistTemplate` and `isCutlistTemplate`.
  - `getCutlistTable({ labels, rows, target })` → `{ columns, rows }` (column ids/labels/`isNumeric` + cells as strings), where `target` is `"modal"` or a template. `getColumnDefinitions` picks `getLegacyColumns` (the modal's columns and the legacy template's, which differ only in Mueble, Servicios and the edge columns) or `getOptimizerColumns`; shared columns come from small helpers (`getWidthColumn`, `getServicesColumn`…).
  - `serializeCutlistCSV(table)` and `serializeCutlistTSV(table)`.
- `utils/cutlist-template-preference.ts`: `readCutlistTemplate()`/`saveCutlistTemplate(template)`, the last chosen template in `localStorage` (`melaminapp:cutlist-template`). Every access is in a try/catch, and a missing, unknown or unreadable value gives the default.
- `utils/get-export-file-name.ts`: `getExportFileName`, shared with the scene JSON export (`scene-actions.tsx`).

## Data flow

1. **Rows**: `getCutlistRows` orders the objects with `getObjectsTree` (`editor-3d/objects/objects-tree.ts`, exported from `~/features/editor-3d`, the same tree the objects list renders): each category (its groups' objects, then its ungrouped objects), then the groups and the ungrouped objects without a category. It keeps only the pieces to cut (`isCutlistObject`: wood sheets and grooved boards) with `isHidden === false` that aren't left out of the cutlist (see "Skipping pieces" below); grooved boards have no edges (all "No") and are oriented as vertical-grain sheets. Rails, shapes, measuring tapes, texts and guide lines never appear.
2. **Small pieces**: with "Unir piezas pequeñas" checked (the default), the small pieces (strips) are joined into blocks first, from the single pieces (see "Small pieces").
3. **Grouping**: with "Agrupar piezas iguales" checked (the default, reset every time the modal opens: local state in `CutlistContent`), `groupCutlistRows` merges identical pieces into one row. Pieces are identical when their type (`objectType`), width and height (rounded mm, as shown), thickness and grain direction (not columns), the four edges, the finish color (`props.color`, compared lowercased), their description (see below; so categories, names and notes, compared uppercased) and their services (`MLM-78`, compared as shown) match. A merged row keeps the first piece's id and position in the order above, and its `quantity` is the number of pieces. A rotated piece (600×400 vertical vs 400×600 horizontal) is a different row. Unchecked, the table shows one row per piece, each with Cantidad 1. The footer's "Piezas: N" counts pieces, so it's the same in both modes.
4. **Columns** (the modal and the "Madecentro legacy" template, in this order; the optimizador's are in "Export templates"): Color (the finish name from `getFinishName(color)`, exported from `~/features/editor-3d` and defined in `wood-sheet.finishes.ts`: "Blanco", "Nogal"…, or the raw color when it isn't one of `MELAMINE_FINISHES`), **Mueble** (exports only, always empty), Cantidad (`quantity`), Base, Altura (the sheet's sizes as placed in the scene, see "Orientation"; named Ancho and Alto until round 8), Descripción (`description`, see "Description" below), **Servicios** (modal only, `MLM-78`, see "Per-sheet services"), Rotar ("Sí" when the row's `grainDirection` is `horizontal`, empty otherwise; `MLM-84`, always empty before), and the four edge columns (B1 = left, B2 = right, A1 = top, A2 = bottom; round 6 renamed them from "Canto izq./der./sup./inf."). In the modal the edge headers are "Canto B1", "Canto B2", "Canto A1", "Canto A2" (`columns.edgePrefix` + the code) with "Sí"/"No" values; in the legacy exports they are "B1", "B2", "A1", "A2" with "1" for a textured edge and an empty cell otherwise (round 9, `getLegacyEdgeValue`). "Mueble" is left empty to be filled in the spreadsheet; "Rotar" holds "Sí" (the `yes` label) for a horizontal-grain row in the modal and in the legacy exports alike (a block row uses its first strip's grain). Thickness, grain direction and notes aren't columns (`MLM-52` round 5 removed Espesor, Notas and Dirección veta). Sizes are millimeters rounded to integers. An edge is "Sí" (modal) / "1" (exports) when it's textured (`edges[edge].isTextured`, "Con textura" in the inspector), and "No" / empty otherwise. Edges refer to the unrotated sheet, as in the inspector, so the A1 (top) edge of a rotated sheet may not be on top in the scene.
5. **Copy** ("Copiar"): `copyToClipboard(serializeCutlistTSV(exportTable))`, where `exportTable` has the columns of the template chosen in "Plantilla": header + rows, tab-separated, `\n` between rows; tabs and line breaks inside a cell become a space so each piece stays on one row. The button shows a check and "Copiado" for 2 s.
6. **Download** ("Descargar CSV"): `downloadTextFile` with a UTF-8 BOM + `serializeCutlistCSV(exportTable)` (comma-separated, CRLF; cells containing `,`, `"` or a line break are quoted, with `"` doubled), `text/csv;charset=utf-8`. The file is `<project name>-lista-de-cortes.csv` (the name passed through `getExportFileName`), or `lista-de-cortes.csv` when the scene isn't a saved project. The page passes the project name as `exportFileName` to `EditorBottomToolbar`, like it does to `EditorToolbar`.
7. Both exports use the included rows as shown (joined and grouped or not), with the columns of the chosen template; the excluded rows at the end of the modal are never exported. Both buttons are disabled when there are no included rows.

## Export templates

Since `MLM-78` the copied TSV and the downloaded CSV take the format of the template chosen in the footer's "Plantilla" select. The modal table never changes with it. The select applies to both buttons, defaults to "Madecentro optimizador", and the last choice is remembered in this browser (`utils/cutlist-template-preference.ts`, read when the modal mounts). It's shown even when the export buttons are disabled. The file name is the same for both templates.

- **Madecentro legacy** (`madecentro-legacy`): the export from before `MLM-78`, unchanged: Color, Mueble, Cantidad, Base, Altura, Descripción, Rotar, B1, B2, A1, A2 (see "Data flow" step 4). No Servicios.
- **Madecentro optimizador** (`madecentro-optimizador`), in this order:
  - **Ancho (mm)** and **Alto (mm)**: Base and Altura (rounded mm, see "Orientation").
  - **Cantidad**.
  - **Descripción**: the same as the modal and legacy.
  - **Veta**: "Vertical" or "Horizontal" (`grainDirections` in `cutlist.content.ts`), the row's grain direction as the piece is placed (it swaps with the sizes, see "Orientation"). Grooved boards are always "Vertical".
  - **Canto Superior**, **Canto Inferior**, **Canto Izquierdo** and **Canto Derecho**: the A1 (top), A2 (bottom), B1 (left) and B2 (right) edges. A textured edge holds the piece's finish name (`getFinishName(row.color)`, the same value as the legacy Color column, e.g. "Blanco"; until `MLM-78` testing it was the placeholder "EL COLOR"); an untextured one is empty. Joined strips blocks have no textured edges.
  - **Servicios**: the row's services.
  - There's no Color column: pieces of every finish go in one file, and the finish is in the Descripción.

A new template: add its id to `CUTLIST_TEMPLATES`, a branch in `getColumnDefinitions` with its column list (reusing the column helpers), its headers to `CutlistTableLabels`, `useCutlistTableLabels` and `cutlist.content.ts`, and its name under `templates` in `cutlist.content.ts`. Saved preferences keep working, since unknown values fall back to the default.

## Orientation

Base and Altura are the sheet's sizes **as it's placed in the scene**, not its own width/height (the inspector's "Ancho"/"Alto", which stay unchanged). `orientSheet` (`utils/cutlist-orientation.ts`, bug fix in `MLM-52` testing) leaves out the scene axis the thickness is on, using `getAxisMapping(rotation)` (exported from `~/features/editor-3d`):

| Sheet placement | Thickness on | Base | Altura |
| --- | --- | --- | --- |
| Front/back panel | Z | X | Y |
| Side panel | X | Z (depth) | Y |
| Lying flat | Y | X | Z (depth) |

When Base ends up being the sheet's own height, the sizes swap and so do the edges (so A1/A2 are always the edges along Base and B1/B2, L1/L2 in the description, the ones along Altura: own left → A1, right → A2, top → B1, bottom → B2) and the grain direction (used only for grouping). E.g. a 600×400×15 sheet rotated 90° in X and Z lies flat, 400 along X and 600 along Z: Base 400, Altura 600, and its own left/right edges become A1/A2.

## Description

`getCutlistDescription({ category, color, edges, name, notes })` (`utils/cutlist-description.ts`, `MLM-52` round 7, reworked in `MLM-55`) builds the Descripción of each piece when its row is created:

`<group or category> - <finish> - <name> - <notes> - <edges>`, uppercased.

- The first part (`parentName`) is the name of the piece's group when it's in one, and the name of its own category otherwise (`MLM-75`; until then it was always the category, the group's for grouped pieces). `getVisibleCutlistPieces` takes it from the `getObjectsTree` node each object is listed under; ungrouped objects at the root get `""`.
- The sheet name is used whole (until `MLM-55` it was split at its first `:`, the first part going before the finish).
- The finish is `getFinishName(color)`, as in the Color column.
- The notes have every run of whitespace (line breaks included) turned into one space.
- The edges are the textured ones only, in the column order, as codes separated by spaces: **L1** (left), **L2** (right), **A1** (top), **A2** (bottom). The column headers are B1/B2 for the left/right edges; only the description uses L.
- Empty parts (no category, no notes, no textured edges) are skipped, so there's never an empty slot between separators. Each part is trimmed.

Examples: "Lateral" in a group "Mueble alto" (in category "Cocina"), Blanco → `MUEBLE ALTO - BLANCO - LATERAL`; "Estructura: Lateral" ungrouped in category "Cocina", Roble natural, notes "Some notes", all edges textured → `COCINA - ROBLE NATURAL - ESTRUCTURA: LATERAL - SOME NOTES - L1 L2 A1 A2`; "Repisa" with no category, Blanco, no notes, only the left edge textured → `BLANCO - REPISA - L1`.

## Small pieces

Since `MLM-75`, the cutlist joins the small pieces (strips; narrow pieces until `MLM-84`) into blocks, exactly as the "Tableros" modal does (see "Small pieces" in `boards-layout.md`), so the cutlist lists the same pieces the boards are cut into. `joinCutlistStrips` splits the included rows by type, color and thickness (`getGroupKey`, exported from `utils/boards-layout.ts`), orients each one on the board (`getPieceSize`, also exported from there) and runs `joinSmallPieces` with that type's board size and kerf (`getBoardStock(settings, objectType)`, settings from `useSceneBoardSettings`). So a strip is a piece smaller than 150 × 150 mm and than 60 × 120 mm (either way), the strips are stacked by grain, with the kerf between them, and a block never gets bigger than the board.

- **Block row**: one row per block, listed where its first listed strip was. Cantidad 1; Base × Altura is the block's size (the strips side by side plus the kerf between them, as long as its longest strip), turned back from the board orientation with its first strip's grain direction; color, thickness, type and id are its first strip's (biggest first, as in the block). The edge columns are all "No" (empty in the exports), since the edges are banded after the block is ripped.
- **Descripción**: `PIEZAS PEQUEÑAS: <strip description> (<Base> × <Altura>) | …`, every strip in the block's order, each with its own description (edges included) and size. "Piezas pequeñas" is `stripsLabel` in `cutlist.content.ts` ("Tiras" until `MLM-84`).
- **Unchanged**: lone strips (a block of one) and strips too big for the board stay regular rows.
- **Checkbox**: "Unir piezas pequeñas" (`joinSmallPieces` in `cutlist.content.ts`; "Unir piezas angostas" until `MLM-84`), before "Agrupar piezas iguales", local state in `CutlistContent`, checked every time the modal opens. Unchecked, every strip is its own row. It applies to the table and both exports.
- **Order**: joining runs on the single pieces, then grouping merges identical rows (identical blocks too). "Piezas: N" counts real pieces (each strip is one), so it's the same with either checkbox.
- **Excluded pieces** are never joined.

## Per-sheet notes

`WoodSheetProps.notes` (plain text, default `""`) is edited in the single wood sheet inspector ("Notas", `wood-sheet.text-area-field.tsx`; see `wood-sheet-textures.md`). It's part of the piece's description in the cutlist (there's no Notas column since round 5). It's saved with the sheet (drafts, cloud projects, exported files) and parsed by `parseWoodSheetProps` (see `scene-file.md`).

## Per-sheet services

`services` (`MLM-78`; plain text, default `""`) is a prop of wood sheets and grooved boards, edited in their single inspectors ("Servicios", below "Notas", the same `WoodSheetTextAreaField`), not in the multiple inspectors. It's saved like `notes` and parsed with that default (`parseWoodSheetProps`, `parseGroovedBoardProps`), so older scenes load with empty services.

In the cutlist it's `CutlistRow.services`: trimmed, with every run of whitespace (line breaks included) turned into one space (`toSingleLine` in `cutlist.ts`). It isn't part of the Descripción. It shows in the modal's Servicios column (included and excluded rows) and in the optimizador export, not in the legacy export. It's part of `getPieceKey`, so pieces with different services are never merged. A joined strips block (`cutlist-strips.ts`) gets its strips' non-empty services joined with " | ", in the strips' order.

## Skipping pieces

Everything is in the cutlist by default. Two flags, both `false` by default and both parsed with that default (so older scenes load with everything included), leave pieces out:

- `WoodSheetProps.isExcludedFromCutlist`: the sheet's own flag. Edited with the "Incluir en la lista de cortes" `Checkbox` (checked = included) in the single wood sheet inspector, and in the multiple wood sheets inspector, where it's checked/unchecked when the sheets agree and indeterminate when they differ; clicking it sets all of them (`updateObjectsProps`, one undo step; clicking while indeterminate includes them all).
- `SceneGroup.isExcludedFromCutlist`: the group's flag, edited with "Incluir el grupo en la lista de cortes" in a "Lista de cortes" section of the group inspector (`editor-panel/components/group-cutlist-section.tsx`, shown only when the group has at least one wood sheet or grooved board) through `editorCommands.setGroupExcludedFromCutlist(groupId, value)` (calls `recordChange()`). New groups start included; copies (copy/paste, duplicate) keep the flag. Parsed in `parseGroups` (`scene-file.ts`).

Rule (`isExcludedFromCutlist` in `utils/cutlist-pieces.ts`): **the group wins**. A sheet is left out when its own flag is on, or when it's in a group whose flag is on, whatever its own flag says. Left-out sheets aren't in the "Piezas" count, the TSV, the CSV or the "Tableros" modal; the cutlist modal only lists them at the end, as described below.

### Excluded pieces in the modal

Since `MLM-74`, the modal table ends with the visible pieces left out of the cutlist (`getExcludedCutlistRows`), after a full-width heading row "Excluidas de la lista de cortes" (`excludedHeading` in `cutlist.content.ts`), with their cells in a lighter color (`text-neutral-400`). Hidden pieces never show, excluded or not.

- They have the same columns and order rules as the included rows, and "Agrupar piezas iguales" applies to them too, but `groupCutlistRows` runs on each list separately, so an excluded piece is never merged with an included one.
- No heading when there are no excluded pieces.
- "Piezas: N" counts only the included pieces, and "Copiar"/"Descargar CSV" export only them (they're built from the included rows alone).
- The empty message shows only when there are neither included nor excluded pieces. With only excluded pieces, the table shows the heading and those rows, and both export buttons are disabled.

In the objects list, rows of sheets and groups whose **own** flag is on show `CutlistExcludedMark` (`editor-panel/components/cutlist-excluded-mark.tsx`): a muted `CUTLIST_EXCLUDED` icon (lucide `ListX`) before the visibility button, with the tooltip "Excluido de la lista de cortes". Sheets inside an excluded group don't get their own mark; the group row shows it.

The `Checkbox` primitive (`src/components/primitive/checkbox/`) wraps Base UI's `Checkbox` with its label (`checked`, `indeterminate`, `label`, `onCheckedChange`).

## Extending

- A new column: add a definition to `getLegacyColumns` and/or `getOptimizerColumns` in `utils/cutlist-table.ts` (`id`, `label`, `isNumeric`, `getValue`; use `isModal` in `getLegacyColumns` when it's only for the modal or only for the legacy export), its label to `CutlistTableLabels`, `useCutlistTableLabels` and `cutlist.content.ts`, and to `CutlistRow` if it needs new data (plus `getPieceKey`/`mergeRows` if it should decide or combine merged pieces).
- The "Tableros" modal (`boards-layout.md`) lays out the same rows (`getCutlistRows`, not grouped) and uses their `name` (the sheet name, not a column) on each piece, so a change to which pieces are listed changes both.
- Another object type in the cutlist (e.g. shapes): widen `isCutlistObject` (`editor-3d/objects/cutlist-objects.ts`) and decide what the sheet-only columns (color, edges) show for it.
