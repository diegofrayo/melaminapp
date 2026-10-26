# Boards layout

The "Tableros" modal (`MLM-56`) shows how many stock boards the project needs: the pieces of the cutlist laid out on boards, one set of boards per finish color and thickness, each board drawn to scale with its pieces in place. It's opened from the "Tableros" button of the bottom toolbar, right after "Lista de cortes". The board size and the saw kerf are project settings, saved with the scene.

## Main files

- `src/features/editor-toolbar/components/boards-layout-button.tsx`: `BoardsLayoutButton`, the bottom toolbar button (`GHOST` `SM`, `BOARDS_LAYOUT` icon, lucide `LayoutDashboard`) and the `Modal` (`w-[72rem]`, `max-h-[85dvh]`) titled "Tableros".
- `components/boards-layout-content.tsx`: `BoardsLayoutContent`, the modal body: the settings and "Tableros necesarios: N" on top, the groups in a box that scrolls, then the hint ("Medidas en milímetros. La veta del tablero va a lo largo…") and "Cerrar". "No hay tableros visibles en la escena." when there are no pieces. Only mounted while the modal is open, so the layout isn't computed on every scene change.
- `components/boards-settings.tsx`: `BoardsSettings`, the "Tamaño del tablero" `Select` (the presets 2800 × 2070, 2440 × 1830 and 2150 × 1830 mm, plus "Personalizado") and the `NumberInput`s "Largo" and "Ancho" (only with "Personalizado") and "Corte de sierra". Each change calls `editorCommands.setBoardSettings`. The select has its own label, built like the `NumberInput` ones (a `<span>` wrapping the `<label>`, then the control with `mt-1`), so the three controls line up: the `NumberInput` label sits in Base UI's `ScrubArea` `<span>`, whose line box is taller than the text-xs label (bug fixed in `MLM-56` testing). The `Select` primitive puts its `z-50` on the `Positioner`, so its options open above the modal (they opened behind it before).
- `components/boards-group.tsx`: `BoardsGroup`, one color/thickness group: "<finish> · <thickness> mm", "N tableros · P % aprovechado", the pieces that don't fit ("No caben en el tablero: …", in red) and the boards in a two-column grid.
- `components/board-drawing.tsx`: `BoardDrawing` ("Tablero N · M piezas" and the board) and `BoardPieceDrawing` (one piece).
- `components/boards-layout.content.ts` (key `boards-layout`): every label.
- `utils/boards-layout.ts`: `getBoardsLayout({ rows, settings })`, the packing (pure, no React).
- `src/features/editor-3d/objects/board-settings.ts`: `DEFAULT_BOARD_SETTINGS` (`{ length: 2800, width: 2070, kerf: 4 }`), `MIN_BOARD_SIZE_MM` and `parseBoardSettings`. The `BoardSettings` type is in `scene-object.types.ts`.

## Data flow

1. **Pieces**: `getCutlistRows` (`utils/cutlist.ts`, see `cutlist.md`), not grouped: one row per visible wood sheet that isn't left out of the cutlist (by its own flag or its group's). So the boards always have the same pieces as the cutlist. The rows carry the sheet `name` (added for this modal) besides the description.
2. **Groups**: `getBoardsLayout` splits the rows by finish color (lowercased) and thickness (rounded mm), in the order their first piece is listed in the cutlist. A white 15 mm piece and a white 18 mm one are on different boards.
3. **Grain**: the board's grain runs along its length. A piece keeps its grain along it, so it's never rotated: the side along its own grain goes along the board's length. The row's `grainDirection` is oriented like its Base and Altura (`horizontal` runs along Base, see "Orientation" in `cutlist.md`), so a horizontal-grain piece puts Base along the length and a vertical-grain one puts Altura there. Sizes are rounded to the millimeter. This applies to every finish, plain colors included (decided in `MLM-56`).
4. **Packing** (guillotine, first fit decreasing): pieces are sorted by area, then longest side, biggest first. Each one goes into the first board that has room for it, in that board's smallest free rectangle that fits (top left corner), and a new board is opened when none has room. Placing a piece splits its free rectangle in two (`splitFreeRect`): one on its right and one below it; the first cut runs across the side with less room left, so the other rectangle stays as big as possible. `kerf` is taken off both, so there's always a kerf between neighbouring pieces, but not between a piece and the board's edge. Every cut runs edge to edge of its rectangle, so a panel saw can cut the layout. It's a heuristic: it doesn't promise the fewest boards possible.
5. **Too big**: a piece longer than the board's length or wider than its width (in its grain direction) isn't placed; it's in the group's `unplacedPieces`, listed with its name and Base × Altura. A group whose pieces are all too big shows 0 boards.
6. **Usage**: the pieces' area over the area of the group's boards (`usage`, 0–1), shown as a rounded percentage. "Tableros necesarios" is the sum of the groups' boards.

## Drawing

Boards are HTML boxes (not SVG), lying down: the length (the grain) runs horizontally, `aspect-ratio: length / width`, grey background (the grey that's left is waste). Pieces are absolutely positioned with percentages of the board (`x`/`width` along the length, `y`/`height` along the width), so the drawing scales with the modal. Each piece shows Base × Altura (as in the cutlist, so they match its rows, even when the piece lies the other way on the board) and its name, both truncated or clipped when the piece is too small, on a light chip (`bg-white/80`) so they're readable on any finish.

**Texture** (added in `MLM-56` testing): each piece looks like the sheet in the 3D view. Its background is its finish color, and over it an inline SVG (`mix-blend-multiply`, inside an `isolate` piece so it only blends with that color) fills the piece with the wood grain image (`WOOD_GRAIN_TEXTURE_PATH`, exported from `~/features/editor-3d` with `WOOD_GRAIN_TILE_SIZE_MM`) as a `<pattern>`. The SVG's `viewBox` is the piece's size in millimeters, so one tile measures 600 mm as in 3D. The pattern is rotated 90° (the image's grain is vertical) so the grain runs along the board's length, and shifted by the piece's position on the board (`translate(-x -y)`), so the grain continues from one piece to the next as on the board they're cut from. Each pattern needs a unique id (`useId`, stripped of the characters that break `url(#…)`). There's one pattern per piece; they all share the same cached image. Hovering a piece outlines it in sky blue and shows its cutlist description and size in a `Tooltip`; the tooltips share a `Tooltip.Provider`, so moving between pieces shows the next one at once.

## Board settings

`BoardSettings` (`{ length, width, kerf }`, millimeters) is part of the `SceneDocument` (`boardSettings`), like the project notes: in `editor-store` (default `DEFAULT_BOARD_SETTINGS`), saved in drafts, cloud projects and exported files, and in the conflict diff. It's not part of the undo history. `editorCommands.setBoardSettings(partial)` merges the change (no `recordChange()`); `useSceneBoardSettings()` reads it. `clearScene` ("Nueva escena") resets it to the defaults; `importSceneFile` and `restoreScene` take the file's. The clipboard writes the defaults (copied objects never carry the source project's settings). Parsing: see `scene-file.md`.

The size `Select` shows the preset that matches the saved size, or "Personalizado" (with the Largo and Ancho inputs) when it matches none. Choosing "Personalizado" keeps the current size and shows the inputs; they stay shown while the modal is open, even if the typed size matches a preset. Largo and Ancho are clamped to at least `MIN_BOARD_SIZE_MM` (1 mm) and the kerf to at least 0. The layout updates as soon as a value changes.

## Extending

- A new preset: add it to `BOARD_SIZE_PRESETS` in `boards-settings.tsx`.
- Edge trim (a margin along the board's edges): add it to `BoardSettings` (+ `DEFAULT_BOARD_SETTINGS`, `parseBoardSettings`) and start each board's free rectangle inset by it in `layOutGroup`.
- Rotating pieces without grain: let `placePiece` also try the piece rotated (swap `width`/`height` in `PieceSize`) for the pieces allowed to rotate.
