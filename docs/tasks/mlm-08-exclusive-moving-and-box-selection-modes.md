# mlm-08: Moving mode and box selection can't be on at the same time

- **ID**: mlm-08
- **Type**: improvement
- **Status**: done
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: small
- **Ship**: main
- **Shipped**: f60229a (commit on main)
- **Started**: 2026-10-19 10:20
- **Finished**: 2026-10-19 10:26
- **Duration**: 6m

## Request

"Moving and Selection modes can't be enabled at the same time"

## Problem

The two interaction modes are independent flags in `src/features/editor-3d/store/interaction-store.ts:28,33` (`isBoxSelectionActive`, `isMovingModeActive`), and their commands set only their own flag:

- `selectionCommands.setBoxSelectionActive` / `toggleBoxSelection` (`src/features/editor-3d/api/selection-commands.ts:68-74`)
- `selectionCommands.setMovingModeActive` / `toggleMovingMode` (`src/features/editor-3d/api/selection-commands.ts:76-83`)

So both can be on together: press `B` then `M` (or click both toolbar buttons in `src/features/editor-panel/components/editor-toolbar.tsx:203-234`) and both buttons stay pressed. In that state box selection captures left drags (`docs/specs/editor-interactions.md:44`), so the moving mode looks on but can't move anything.

**Repro**: open a project, press `B` (box selection on), press `M`. **Expected**: only moving mode is on. **Actual**: both buttons are pressed.

## Proposed approach

Make the modes mutually exclusive in the commands layer, so every entry point (toolbar buttons, `B`/`M` shortcuts in `src/features/editor-3d/shortcuts/use-editor-shortcuts.ts:41-44`, Esc at lines 45-49, any future caller) gets it for free:

1. In `selectionCommands.setBoxSelectionActive(isActive)`: when `isActive` is `true`, also set `isMovingModeActive: false` in the same `useInteractionStore.setState` call. When `false`, only turn box selection off (moving mode stays off; it already was).
2. In `selectionCommands.setMovingModeActive(isActive)`: when `isActive` is `true`, also set `isBoxSelectionActive: false` and `selectionRectangle: null` in the same `setState` call. When `false`, only turn moving mode off.
3. `toggleBoxSelection` / `toggleMovingMode` keep delegating to the setters, so they inherit the rule. No change needed in the toolbar or shortcuts: the pressed states already read from the store through `useIsBoxSelectionActive` / `useIsMovingModeActive`.
4. Add a `// NOTE:` explaining why the modes are exclusive (box selection captures left drags, so moving mode can't work while it's on).
5. Other paths that change the modes: Esc only turns box selection off (fine); the reset planned in mlm-03 (`docs/tasks/mlm-03-reset-interaction-modes-between-projects.md`) sets both to `false` (consistent). No other code sets these flags (checked with a search of `src/`).
6. Update `docs/specs/editor-interactions.md` ("Moving mode" section: State/Toggles bullets, and the box selection bullet under "In both modes" at line 44) to say the two modes are mutually exclusive and turning one on turns the other off.

Rejected: enforcing it in the toolbar/shortcut handlers (duplicated, and misses other callers); merging both flags into a single `interactionMode` enum (larger refactor of the store, hooks and queries for the same visible result).

## Acceptance criteria

- [x] With box selection on, pressing `M` (or clicking the moving mode button) turns moving mode on and box selection off: only the `MOVE` button is pressed (`aria-pressed="true"`), the crosshair cursor is gone, and dragging a selected object moves it.
- [x] With moving mode on, pressing `B` (or clicking the box selection button) turns box selection on and moving mode off: only the box selection button is pressed, the cursor is a crosshair, left drags draw the rectangle, and resize handles are shown again for a selected object.
- [x] Turning a mode off (button, its shortcut, or Esc for box selection) leaves both modes off.
- [x] Toggling a mode on and off repeatedly with no other mode involved works as before.
- [x] At no point can both toolbar buttons be pressed at the same time.
- [x] The rule lives in `src/features/editor-3d/api/selection-commands.ts`; `editor-toolbar.tsx` and `use-editor-shortcuts.ts` need no logic changes for it.
- [x] `docs/specs/editor-interactions.md` documents that the two modes are mutually exclusive.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- No deviations. Turning a mode on uses a conditional spread in the same `setState` call; turning it off only changes its own flag (box selection still clears its rectangle). The 10 `pnpm lint` warnings are pre-existing (none in the changed file).
- Interactive criteria were verified by reading the code paths (toolbar/shortcuts read the flags from the store), not in a browser.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors, 10 pre-existing warnings, none in the changed file), build ✅
- Criteria: AC1 ✅ (code) 🖐 · AC2 ✅ (code) 🖐 · AC3 ✅ · AC4 ✅ · AC5 ✅ · AC6 ✅ · AC7 ✅ · AC8 ✅
  - AC1/AC2 traced through the code: toolbar `aria-pressed` and the `cursor-crosshair` class (`editor-canvas.tsx:28`) read the store via `useIsBoxSelectionActive`/`useIsMovingModeActive`; the box selection capture listeners are removed by the `use-box-selection.ts` effect cleanup when the flag turns off; move drag gates on `isMovingModeActive()` (`use-move-interaction.ts:50`); handles depend on `!isMovingModeActive` (`scene-objects.tsx:31-32`). Still worth a quick browser check (manual TC-moving-mode-12/13).
  - No other writers of the two flags in `src/` (only `selection-commands.ts`); Esc only calls `setBoxSelectionActive(false)`.
- Issues: none.
- Out of scope (sent to backlog): pressing `M`, `B` or Esc in the middle of a box selection drag leaves the drag's window listeners alive, so the rectangle reappears and the selection is applied on release with the mode already off (pre-existing for `B`/Esc, now also reachable with `M`).

