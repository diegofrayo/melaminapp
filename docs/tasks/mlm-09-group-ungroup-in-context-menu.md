# mlm-09: Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu

- **ID**: mlm-09
- **Type**: feature
- **Status**: in-review
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-09-group-ungroup-in-context-menu
- **Plan**: `docs/plans/mlm-09-group-ungroup-in-context-menu.md`
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: 2026-10-19 11:06
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

"if i have multiple objects selected and i do right-click, i want to see the option group/ungroup the objects in the contextual menu"

Follow-up answers to the open questions (verbatim):

1. above — insert items stay in the menu; selection actions go above them.
2. only "Agrupar" — a multiple selection that includes groups/parts of groups shows only "Agrupar", like the panel.
3. nothing — one object inside a group selected by double click: no group/ungroup action.
4. wherever — actions show wherever the right click lands.
5. add the other actions (hide/show, duplicate, delete) — the menu also gets the panel's other selection actions: hide/show, duplicate, delete.

## Problem

A right click (without dragging) on the 3D view opens the insert menu: `useInsertMenuTrigger` (`src/features/editor-3d/interactions/insert-menu/use-insert-menu-trigger.ts:33-45`) stores `{ screenPoint, target }` with `setInsertMenu`, and `InsertMenuContent` (`src/features/editor-3d/interactions/insert-menu/insert-menu.tsx:28-63`) always renders the same thing: the "Insertar aquí" title (`insert-menu.content.ts`) and one item per object type. It ignores the selection entirely, so there is no way to act on the selected objects (group, ungroup, hide, duplicate, delete) from the menu. Right clicks don't change the selection (`use-move-interaction.ts:127` only handles the left button), so the selection at menu-open time is whatever was selected before.

All the actions already exist, and the menu should reuse them:

- Commands (all call `recordChange()`, so each is one undo step):
  - `editorCommands.groupObjects(ids)` / `editorCommands.ungroupObjects(ids)` in `src/features/editor-3d/api/group-commands.ts`.
  - `editorCommands.setObjectsHidden(ids, isHidden)`, `editorCommands.duplicateObjects(ids)` (selects the copies) and `editorCommands.removeObjects(ids)` in `src/features/editor-3d/api/objects-commands.ts:89-146`. Hiding also drops the objects from the selection.
- Selection kind: `useSelection()` (`src/features/editor-3d/api/hooks.ts:21`) returns `getSelection()` (`src/features/editor-3d/store/selection.ts:16`): `none`, `object` (one object, including one inside a group selected with a double click), `group` (exactly one whole group) or `multiple`.
- Editor panel: `SelectionInspector` → `ObjectInspector` / `ObjectsInspector` render `SelectionActions` (`src/features/editor-panel/components/selection-actions.tsx`). Labels in `src/features/editor-panel/editor-panel.content.ts:63-74`.

### Panel behavior to mirror

| Selection kind | Agrupar | Desagrupar | Ocultar / Mostrar | Duplicar | Eliminar |
| --- | --- | --- | --- | --- | --- |
| `none` | – | – | – | – | – |
| `object` (loose, or inside a group) | – | – | yes | yes | yes |
| `group` | – | yes | yes | yes | yes |
| `multiple` (any mix, incl. groups / parts of groups) | yes | – | yes | yes | yes |

- Order in the panel: Agrupar / Desagrupar, Ocultar/Mostrar, Duplicar, Eliminar (Eliminar styled as destructive).
- Visibility label: "Mostrar" (icon `EYE`) when **every** selected object is hidden, otherwise "Ocultar" (icon `EYE_OFF`); clicking sets all selected objects to the opposite of "all hidden" (`object-inspector.tsx:74`, `objects-inspector.tsx:84`).
- Icons: `GROUP`, `UNGROUP`, `EYE` / `EYE_OFF`, `COPY`, `TRASH`.

## Proposed approach

Add a selection section at the top of the existing right-click menu, above the unchanged "Insertar aquí" section, whose items follow the panel table above. See the plan for the task breakdown. In short:

1. Add a `Dropdown.Separator` part to `src/components/primitive/dropdown/dropdown.tsx` (Base UI `Menu.Separator`) to divide the two sections.
2. In `src/features/editor-3d/interactions/insert-menu/`, add a `SelectionMenuItems` component that reads `useSelection()` from `../../api` and renders the applicable items (each calls the matching `editorCommands` method with the selected ids and then `setInsertMenu(null)`); `InsertMenuContent` renders it, then a separator, then the existing insert section. For `none` nothing is added (no separator either).
3. Strings in `insert-menu.content.ts` (the editor-3d feature can't import the panel's dictionary). No header for the selection section; the separator divides it from "Insertar aquí".
4. Document the menu in `docs/specs/editor-interactions.md`.

Rejected: a separate context menu component/trigger for selections (duplicates the right-click detection and anchoring); new action logic in the menu (the commands already handle everything and record undo); renaming the `insert-menu` files/store fields to "context menu" (churn across the interaction store and trigger for no behavior change; a `// NOTE:` explains the wider role instead); "Desagrupar" for mixed selections and anything for a single grouped object (user answers 2 and 3); limiting the actions to right clicks on the selected objects (answer 4).

## Acceptance criteria

- [x] With nothing selected, the menu is unchanged from today ("Insertar aquí" title + one item per object type, no separator).
- [x] With any selection, the selection items appear **above** the "Insertar aquí" section, separated from it by a divider, and the insert items still work as today.
- [x] Items per selection kind match the panel table: `object` → Ocultar/Mostrar, Duplicar, Eliminar; `group` → Desagrupar, Ocultar/Mostrar, Duplicar, Eliminar; `multiple` → Agrupar, Ocultar/Mostrar, Duplicar, Eliminar. Same order as the panel.
- [x] A `multiple` selection that contains whole groups or parts of groups shows "Agrupar" and never "Desagrupar".
- [x] A single object inside a group (selected with a double click) shows no group/ungroup item.
- [x] The items appear wherever the right click lands (on a selected object, an unselected object, the floor or the sky), as long as something is selected.
- [x] "Agrupar" groups the selection into a new "Mueble N" (same as the panel button / Ctrl+G); "Desagrupar" ungroups the whole group (objects stay in the scene).
- [x] "Ocultar" hides all selected objects and clears them from the selection; "Mostrar" is shown instead when every selected object is hidden, and shows them.
- [x] "Duplicar" creates the copies next to the originals and selects them (same as Ctrl/⌘+D); "Eliminar" removes the selected objects (same as Supr), styled as destructive (`Dropdown.Item` `DANGER` variant).
- [x] Every selection item closes the menu, and each action is undone in one Ctrl/⌘+Z step.
- [x] Right-click dragging still pans without opening the menu; the browser context menu still never appears.
- [x] All new text comes from `insert-menu.content.ts` (no inline strings).
- [x] `docs/specs/editor-interactions.md` describes the right-click menu contents per selection kind.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

## Notes

- `Dropdown.Separator` was added to the vendored `src/components/primitive/dropdown/` as the plan asked; it must also be added upstream in `@diegofrayo-pkg`.
- Acceptance criteria were checked by code review and the checks (`build:ts`, `lint`, `build`); the menu was not exercised in a browser.

## QA review
