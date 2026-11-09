# Telescopic rail

A drawer slide. It's drawn as a plain box (it reuses the wood sheet's `Component`), and its `width` is the rail's length. Rails only come in standard widths, so the width is chosen from a list instead of typed or dragged (`MLM-72`).

## Main files

All in `src/features/editor-3d/objects/telescopic-rail/`:

- `telescopic-rail.constants.ts`: `TELESCOPIC_RAIL_WIDTHS_MM` (250 to 700 mm, every 50 mm) and `DEFAULT_TELESCOPIC_RAIL_WIDTH_MM` (450 mm).
- `telescopic-rail.definition.ts`: defaults and `resizableAxes: []`.
- `telescopic-rail.width-select.tsx`: the width select, shared by both inspectors.
- `telescopic-rail.inspector.tsx`: width select, plus the same height, thickness and finish fields as a plain sheet.
- `telescopic-rail.multiple-inspector.tsx`: width select above `WoodSheetMultipleInspector`.
- `telescopic-rail.parse-props.ts`: `parseTelescopicRailProps`.

## How it works

- **Changing the width**: only through the select, which calls `onPropsChange({ width })`, the same path as any inspector field, so each change is one undo step. With several rails selected it applies to all of them, and it shows no value when their widths differ. Below it, the value in centimeters, like the hint of the numeric inputs.
- **No dragging**: with no resizable axes, a rail has no resize handles. A group containing rails can still be resized by its other objects; `resizeObjects` treats the rails as rigid, so they keep their size and only move (`docs/specs/editor-interactions.md`).
- **Saved scenes**: `parseProps` runs on every imported file, local draft, cloud project and preset. It rounds the width to the millimeter and, if the result isn't in the list, replaces it with 450 mm. The object's position is its center, so a converted rail stays centered where it was. The converted value reaches local drafts and cloud projects the next time they're saved.

## Invariants

- A rail loaded from any source always has a width from `TELESCOPIC_RAIL_WIDTHS_MM`.
- To add a standard width, add it to `TELESCOPIC_RAIL_WIDTHS_MM`. Removing one converts rails saved with it to 450 mm the next time they load.
