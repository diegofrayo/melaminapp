# mlm-09: Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu

- **Task**: `docs/tasks/mlm-09-group-ungroup-in-context-menu.md`
- **Type**: feature
- **Status**: done
- **Created**: 2026-10-19
- **Branch**: feat/mlm-09-group-ungroup-in-context-menu
- **Ship**: branch + PR

## Goal

When something is selected, a right click on the 3D view offers the same selection actions as the editor panel (Agrupar or Desagrupar, Ocultar/Mostrar, Duplicar, Eliminar) above the existing "Insertar aquí" items, so the user doesn't have to go to the panel or remember shortcuts.

## Context

- Right click without drag → `useInsertMenuTrigger` (`src/features/editor-3d/interactions/insert-menu/use-insert-menu-trigger.ts`) calls `setInsertMenu({ screenPoint, target })` (`store/interaction-store`). `InsertMenuPopup` / `InsertMenuContent` (`interactions/insert-menu/insert-menu.tsx`) render a controlled `Dropdown` anchored at the click point with the "Insertar aquí" title and one `InsertMenuItem` per registered object type. The selection is ignored and right clicks don't change it.
- `Dropdown` (`src/components/primitive/dropdown/dropdown.tsx`) has `Trigger`, `Popup` and `Item` (with `DEFAULT` / `DANGER` variants from `dropdown.styles.ts`), but no separator.
- `useSelection()` (`editor-3d/api/hooks.ts`) → `Selection` (`store/selection.ts`): `none` | `object` | `group` | `multiple`.
- Commands: `groupObjects`, `ungroupObjects` (`api/group-commands.ts`); `setObjectsHidden`, `duplicateObjects`, `removeObjects` (`api/objects-commands.ts`). All record undo.
- The panel's availability rules (`editor-panel/components/selection-actions.tsx`, used by `object-inspector.tsx` and `objects-inspector.tsx`) are tabulated in the task file ("Panel behavior to mirror"); the menu copies them exactly.

## Approach

A new `SelectionMenuItems` component inside the insert-menu folder renders the applicable items for the current selection, on top of the menu, followed by a `Dropdown.Separator`, then the existing insert section unchanged. Availability is derived from `selection.kind` the same way the panel does (`group` → Desagrupar, `multiple` → Agrupar, `object` → neither; hide/show, duplicate and delete for every non-empty selection). The visibility item uses "every selected object is hidden" like the panel. Each item calls the command with the selected ids and closes the menu with `setInsertMenu(null)`.

Rejected:
- Sharing a single availability helper between panel and menu: the rule is three lines and the panel component would need refactoring for no behavior change.
- Renaming `insert-menu` files, dictionary key and `insertMenu` store state to "context menu": churn without behavior change; a `// NOTE:` on `InsertMenuContent` explains the menu now also holds selection actions.
- Reusing `editor-panel.content.ts` strings: `editor-3d` must not depend on the panel feature.
- Shortcut hints next to the menu items: not requested; out of scope.

## Out of scope

- Changing the selection on right click (e.g. right-clicking an unselected object selects it).
- Copy/paste, rename, rotate or other actions not in the panel's `SelectionActions`.
- Keyboard shortcut hints in the menu.
- Any change to the editor panel.

## Open questions

## Tasks

### T1: Dropdown separator
- **Status**: done
- **Files**: `src/components/primitive/dropdown/dropdown.tsx` (edit), `src/components/primitive/dropdown/dropdown.styles.ts` (edit, if a color token is needed)
- **Depends on**: none
- **Steps**:
  1. Add `Dropdown.Separator`, wrapping Base UI `Menu.Separator` (`MenuPrimitive.Separator`), with an optional `className`. Style: thin horizontal line with small vertical margin (e.g. `my-1 h-px`), colored like the popup border (add a `separator` entry in `dropdownStyles` if the existing tokens live there).
- **Acceptance criteria**:
  - [x] `<Dropdown.Separator />` renders a horizontal divider inside a `Dropdown.Popup`, with `role="separator"`.
  - [x] Existing dropdowns look unchanged.
  - [x] `pnpm build:ts` and `pnpm lint` pass.
- **Notes**: `Dropdown.Separator` (Base UI `Menu.Separator`, `my-1 h-px`, `separator` token `bg-neutral-200` in `dropdown.styles.ts`). This edits the vendored `src/components/primitive/`, so the same change needs to go upstream to `@diegofrayo-pkg` or it will be lost on the next copy.

### T2: Selection actions in the right-click menu
- **Status**: done
- **Files**: `src/features/editor-3d/interactions/insert-menu/selection-menu-items.tsx` (create), `src/features/editor-3d/interactions/insert-menu/insert-menu.tsx` (edit), `src/features/editor-3d/interactions/insert-menu/insert-menu.content.ts` (edit)
- **Depends on**: T1
- **Steps**:
  1. Add strings to `insert-menu.content.ts`: `group` ("Agrupar"), `ungroup` ("Desagrupar"), `hide` ("Ocultar"), `show` ("Mostrar"), `duplicate` ("Duplicar"), `delete` ("Eliminar"), e.g. under a `selectionActions` object. Same wording as the panel.
  2. Create `SelectionMenuItems` (default export, no props): reads `useSelection()` from `../../api`; returns `null` for `none`. Otherwise derives the selected objects (`[selection.object]` for `object`, `selection.objects` otherwise) and their ids, and renders `Dropdown.Item`s in the panel order:
     - "Agrupar" (icon `GROUP`) only for `multiple` → `editorCommands.groupObjects(ids)`.
     - "Desagrupar" (icon `UNGROUP`) only for `group` → `editorCommands.ungroupObjects(ids)`.
     - "Mostrar" (`EYE`) when every selected object `isHidden`, else "Ocultar" (`EYE_OFF`) → `editorCommands.setObjectsHidden(ids, !areHidden)`.
     - "Duplicar" (`COPY`) → `editorCommands.duplicateObjects(ids)`.
     - "Eliminar" (`TRASH`, `variant` `DANGER`) → `editorCommands.removeObjects(ids)`.
     - Every handler then calls `setInsertMenu(null)`.
     - Ends with a `Dropdown.Separator` (so the separator only appears when there are items).
  3. In `InsertMenuContent`, render `<SelectionMenuItems />` first inside `Dropdown.Popup`, before the "Insertar aquí" title. Add a `// NOTE:` that the menu also holds the selection actions, mirroring the editor panel's `SelectionActions`. Update the top comment of `InsertMenuPopup` accordingly.
  4. Keep files under the lint limits (300 lines per file, 150 per function); follow `react-guidelines` (section comments, explicit return types).
- **Acceptance criteria**:
  - [x] All selection-related acceptance criteria in the task file pass (items per kind, order, position above the insert section, wherever the click lands, each action's effect, menu closes, one undo step per action).
  - [x] With nothing selected the menu is identical to before (no separator).
  - [x] Insert items still add objects at the clicked point (or as from the library when clicking the sky).
  - [x] No inline user-facing strings; `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.
- **Notes**: No deviations. The panel-like availability is derived inline from `selection.kind` in `selection-menu-items.tsx`; strings under `selectionActions` in `insert-menu.content.ts`.

### T3: Document the right-click menu
- **Status**: done
- **Files**: `docs/specs/editor-interactions.md` (edit)
- **Depends on**: T2
- **Steps**:
  1. Add a short "Right-click menu" section (or bullets under "In both modes", next to the "right drag pans" line): opened by a right click without dragging; selection actions on top per selection kind (the table from the task file, briefly), separator, then "Insertar aquí"; actions apply to the current selection wherever the click lands; implemented in `interactions/insert-menu/`.
- **Acceptance criteria**:
  - [x] `docs/specs/editor-interactions.md` describes the menu contents for `none`, `object`, `group` and `multiple` selections, matching the implementation.
- **Notes**: Added a "Right-click menu" section and a main-files bullet to `docs/specs/editor-interactions.md`.

## QA review

### Round 1: 2026-10-19: PASS
- Checks: build:ts ✅, lint ✅ (0 errors; 10 pre-existing warnings in untouched files), build ✅
- Criteria: T1 ✅ · T2 ✅ · T3 ✅ · task criteria ✅ by code review; visual layout of the menu, separator and destructive item 🖐 (manual, see `docs/qa/context-menu.md`)
- Issues: none.
- Vendored primitive: `Dropdown.Separator` was added to `src/components/primitive/dropdown/dropdown.tsx:144-157` and `dropdown.styles.ts:22` as the plan asked. It is flagged in the T1 notes and the task notes; it must be ported upstream to `@diegofrayo-pkg` or the next copy of the primitives will drop it and break `selection-menu-items.tsx`. Not counted as a failure.
- Out of scope (sent to backlog): PR #2 diff includes 3 unrelated commits because `origin/main` (301d5ca) is behind local `main` (c056ef2).

