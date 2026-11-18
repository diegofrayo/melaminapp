# Grooved board

"Tablero ranurado" (`MLM-61`, type `grooved-board`) is a thin board cut like a wood sheet: it's in the cutlist and the "Tableros" boards layout. Unlike a wood sheet, its thickness is fixed at 3 mm and it's drawn in a flat color, with no wood grain, grain direction or edge finishes.

## Main files

All under `src/features/editor-3d/objects/grooved-board/`:

- `grooved-board.types.ts`: `GroovedBoardProps` = `SheetLikeProps` (`color`, `width`, `height`, `thickness`) + `notes` + `services` (`MLM-78`) + `isExcludedFromCutlist`; `GroovedBoardObject`.
- `grooved-board.constants.ts`: `GROOVED_BOARD_THICKNESS_MM` (3).
- `grooved-board.definition.ts`: the `ObjectDefinition`. Defaults: 600 × 400 × 3 mm, white (`MELAMINE_FINISHES[0]`), no notes or services, included in the cutlist. Icon `GROOVED_BOARD` (lucide `Columns4Icon`, in `src/components/primitive/icon/icon-catalog/library-icons.ts`). `Component` is the plain sheet box (`wood-sheet/wood-sheet.tsx`, shared with rails and shapes), so it's a flat color.
- `grooved-board.parse-props.ts`: `parseGroovedBoardProps`, `parseSheetLikeProps` plus `notes`, `services` and `isExcludedFromCutlist`, with `thickness` always overwritten with `GROOVED_BOARD_THICKNESS_MM`.
- `grooved-board.inspector.tsx`: Ancho, Alto, Espesor (a read-only `NumberInput`, see below), Acabado (`WoodSheetFinishPicker`, the same 10 melamine finishes), Notas and Servicios (`WoodSheetTextAreaField`) and "Incluir en la lista de cortes". Labels come from the `wood-sheet` dictionary.
- `grooved-board.multiple-inspector.tsx`: Ancho, Alto and the read-only Espesor only on a multiple selection (not a group) whose boards all have the same size (`MLM-77`, see "Side panel" in `editor-layout.md`), then Acabado (empty when the boards differ) and "Incluir en la lista de cortes" (indeterminate when they differ; clicking it includes all).
- `grooved-board.content.ts` (key `grooved-board`): the label "Tablero ranurado".
- `src/features/editor-3d/objects/cutlist-objects.ts`: `CutlistObject` (`WoodSheetObject | GroovedBoardObject`), `CutlistObjectType` and `isCutlistObject`, exported from `~/features/editor-3d`. Everything that asks "is this a piece to cut?" uses it: the cutlist rows, the group inspector's "Lista de cortes" section and the objects list's "left out of the cutlist" mark.

## Fixed thickness

The thickness is 3 mm everywhere, and nothing can change it:

- `resizableAxes` is `["x", "y"]`, so the 3D view has no thickness handles.
- `setSize` ignores `z` (only `width`/`height` change).
- The inspector shows it with `NumberInput`'s `readOnly` option (grey box, no typing, stepping or scrubbing), and the multiple inspector shows it the same way, only next to Ancho and Alto.
- `parseProps` sets it to 3 whatever the file, draft or pasted JSON says.

## Cutlist and boards layout

- **Cutlist** (`editor-toolbar/utils/cutlist.ts`, see `cutlist.md`): visible grooved boards that aren't left out (by their own flag or their group's) are rows like wood sheets. Every edge column is "No" / empty. `CutlistRow.objectType` keeps the type, and `groupCutlistRows` never merges a grooved board with a wood sheet.
- **Grain**: grooved boards have none, so their rows get `grainDirection: "vertical"`, the wood sheet default (`getGrainDirection` in `cutlist.ts`): in the boards layout, Altura runs along the board's length and the piece is never rotated (decided in `MLM-61`).
- **Boards layout** (`boards-layout.md`): groups are split by type too (`getGroupKey`: type, color, thickness), so grooved boards are never packed with melamine sheets, not even 3 mm ones of the same color. Their group title starts with the type name: "Tablero ranurado · Blanco · 3 mm" (`boards-group.tsx`; wood sheet groups keep "Blanco · 15 mm"). They're cut from their own stock board (`MLM-70`): `boardSettings.groovedBoard`, 2440 × 1850 mm and 20 mm kerf by default, set in the "Tablero ranurado" block of the modal, which only shows when the cutlist has grooved boards.

## Extending

Another piece-to-cut type needs: its type in `CutlistObject`/`isCutlistObject`, `notes`, `services` and `isExcludedFromCutlist` props, and a case in `getTexturedEdges`/`getGrainDirection` (`cutlist.ts`) when it has no edges or grain.
