# Scene file parsing

How a scene coming from outside the app is validated before it reaches the editor. "Outside" means anything the app didn't just create in memory: an imported `.json` file, JSON pasted from the clipboard, a local draft and a cloud project. All of them go through the same parser, so a scene loads the same way whatever its source.

## Main files

All under `src/features/editor-3d/objects/`:

- `scene-file.ts`: the format (`SCENE_FILE_VERSION`, `createSceneFile`, `serializeSceneFile`) and the parser: `parseSceneFile(content)` (checks `app === "melaminapp"` and throws otherwise) and `parseSceneDocument({ categories?, groups, objects })`.
- `object-definition.types.ts`: `ObjectDefinition.parseProps`, the per-type props parser (required).
- `parse-props.ts`: pure helpers for `parseProps`: `isRecord`, `parseNumberProp` (finite and ≥ `min`), `parseOptionProp` (one of a list), `parseStringProp`, `parseBooleanProp`. Each returns the value or the given fallback.
- `wood-sheet/wood-sheet.parse-props.ts`: `parseSheetLikeProps` (shared by wood sheets, telescopic rails and shapes) and `parseWoodSheetProps` (adds `grainDirection`, `edges`, `notes` and `services`).
- Each type's `*.definition.ts`: its `parseProps`, built from its own `createProps()` defaults.

Callers of the parser: `api/scene-commands.ts` (import), `store/clipboard.ts` (paste), `data-client/.../scene-drafts/data-mapper.ts` (local drafts), `data-client/.../cloud-projects/endpoints/find-scene.ts` (cloud projects) and `pages/editor/hooks/use-scene-autosave.ts`.

## What the parser does

`parseSceneDocument` is lenient: it never throws, it repairs or drops what's wrong and nothing is reported to the user.

- **Objects** (`parseObjects`): an object without a string `id`/`name`, with an unknown `type`, an invalid `position`/`rotation` or a non-object `props` is dropped. Otherwise its props go through `definition.parseProps(props)`:
  - every prop of the type is checked on its own; a missing or invalid one gets the `createProps()` default and the rest are kept as they are;
  - only the type's own props are returned, so unknown keys are left out;
  - `null` drops the object (only guide lines with an invalid `axis`, since a default axis would move the line).
- **Groups, categories and references**: see `docs/specs/objects-list.md` (invalid items dropped, references to missing groups/categories removed, empty groups removed). A group's `isExcludedFromCutlist` is `true` only when it's exactly `true` (missing in older files → `false`, see `cutlist.md`). A group's `action` (`MLM-79`) goes through `parseSceneAction` (`actions/parse-scene-action.ts`): `{ type: "open-drawer" }`, `{ type: "open-door", direction }` (an invalid `direction` becomes `"left"`) or `null` for anything else (see `object-actions.md`).
- **Notes** (`MLM-45`): the project notes, free text stored as is (the notes modal renders it as Markdown, `MLM-51`). A missing or non-string `notes` becomes `""`.
- **Board settings** (`MLM-56`, `MLM-70`): the stock boards of the "Tableros" modal, `boardSettings: { length, width, kerf, groovedBoard: { length, width, kerf } }` in millimeters (see `boards-layout.md`): the top-level fields are the melamine boards, `groovedBoard` the grooved boards. `parseBoardSettings` (`objects/board-settings.ts`) checks each field on its own: `length` and `width` must be finite numbers ≥ `MIN_BOARD_SIZE_MM` (1 mm), `kerf` a finite number ≥ 0; a missing or invalid field (or a missing or non-object `boardSettings` or `groovedBoard`) gets its `DEFAULT_BOARD_SETTINGS` value (melamine 2440, 2150, 20; grooved board 2440, 1850, 20; the kerf was 4 until `MLM-83`, and a saved kerf is kept). Scenes saved before `MLM-70` have no `groovedBoard`, so they keep their melamine settings and get the grooved board defaults.

### Prop rules

The rules match what the inspector lets the user enter:

| Type | Prop | Valid when |
| --- | --- | --- |
| `wood-sheet`, `telescopic-rail`, `shape` | `width`, `height`, `thickness` | finite number ≥ `MIN_SHEET_DIMENSION_MM` (1 mm). A rail's `width` must also be one of `TELESCOPIC_RAIL_WIDTHS_MM` after rounding to the millimeter; otherwise it becomes 450 mm (`telescopic-rail.parse-props.ts`) |
| | `color` | any string |
| `wood-sheet` | `grainDirection` | one of `GRAIN_DIRECTIONS` |
| | `edges` | parsed edge by edge (`top`, `bottom`, `left`, `right`): a missing or non-object edge gets the default finish; inside an edge, `isTextured` is a boolean and `grainDirection` one of `EDGE_GRAIN_DIRECTIONS` |
| | `notes` | string (default `""`) |
| | `services` | string (default `""`, `MLM-78`) |
| | `isExcludedFromCutlist` | boolean (default `false`) |
| | `action` | `{ type: "open-door", direction }` with `direction` one of `DOOR_OPENING_DIRECTIONS` (invalid → `"left"`); anything else, including a drawer, is `null` (default, `MLM-79`) |
| `grooved-board` | `width`, `height` | finite number ≥ `MIN_SHEET_DIMENSION_MM` (1 mm) |
| | `thickness` | always `GROOVED_BOARD_THICKNESS_MM` (3 mm), whatever the file says |
| | `color` | any string |
| | `notes` | string (default `""`) |
| | `services` | string (default `""`, `MLM-78`) |
| | `isExcludedFromCutlist` | boolean (default `false`) |
| `text` | `width`, `height` | finite number ≥ `MIN_TEXT_DIMENSION_MM` (1 mm) |
| | `fontSize` | finite number ≥ `MIN_FONT_SIZE_PX` (1 px) |
| | `color` | any string |
| `measuring-tape` | `length` | finite number ≥ `MIN_TAPE_LENGTH_MM` (1 mm) |
| | `labelsInterval` | one of `LABELS_INTERVALS` (10, 20 … 100) |
| `guide-line` | `axis` | `"x"` or `"y"`; otherwise the guide is dropped |
| | `isDepthGuide` | `true` only on a vertical guide (`axis: "y"`); anything else (missing, scenes saved before MLM-50) is `false` |

## Versions

`SCENE_FILE_VERSION` (now 3) only changes when the format changes; the comment in `scene-file.ts` lists the versions. Adding a prop with a default doesn't need a new version: older files lack it and `parseProps` gives it the default. New object types don't need one either: older parsers drop unknown types. Neither did the top-level `notes` and `boardSettings` fields: files and drafts without them load with empty notes and the default boards.

## Scene document vs. scene content

`SceneDocument` (`scene-object.types.ts`) is everything that's saved and exported: `SceneContent` (`categories`, `groups`, `objects`) plus `notes` and `boardSettings`. The undo history (`history-store.ts`) and the clipboard (`clipboard.ts`) only use `SceneContent`: undo/redo never changes the notes or the board settings, and copied objects carry `notes: ""` and `DEFAULT_BOARD_SETTINGS` (pasting never changes either of them in the target project).

## Adding a prop or an object type

- New prop: add it to the type, to `createProps()` and to `parseProps` with the matching helper (and the rule above).
- New object type: `parseProps` is required by `ObjectDefinition`, so write it from the type's `createProps()` (see `text.definition.ts` for a flat example, `wood-sheet.parse-props.ts` for nested props). Reuse `parseSheetLikeProps` for box-like types.
