# mlm-19: Two-column editor panel and keyboard shortcuts modal

- **ID**: mlm-19
- **Type**: feature
- **Status**: in-review
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-19-two-column-editor-panel-and-shortcuts-modal
- **Plan**: `docs/plans/mlm-19-two-column-editor-panel-and-shortcuts-modal.md`
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: 2026-10-19 16:25
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

> i want to see the editor panel sections in two columns. so, when nothing is selected, i only can see a column with the object list. when an object is selected, show the properties section in a new column, next to the objects column. the 'Teclado y ratón' button is always visible at the botton, when is clicked, the content of this section is displayed in a modal

User's answers to the clarifying questions:

1. Width: the panel is 320px initially (only the objects column). With two columns it is 640px (the 3D view gets narrower).
2. Column order: the properties column goes BEFORE the objects column (between the 3D view and the objects list), so the objects column always stays in the same place at the right edge.
3. The "Teclado y ratón" (keyboard & mouse shortcuts) button moves to the editor toolbar (`src/features/editor-toolbar/`). Clicking it opens a modal with the shortcuts content (currently `src/features/editor-panel/components/editor-shortcuts.tsx`). It's no longer in the panel.
4. Create a task with a branch and a PR.

## Problem

Today the side panel is a single 320px column that stacks everything vertically:

- `src/features/pages/editor/editor.page.tsx:74`: `grid grid-cols-[1fr_320px]` with the canvas `<section>` and `<EditorPanel />`, so the panel width is fixed.
- `src/features/editor-panel/editor-panel.tsx:9-13`: one `<aside className="flex h-full flex-col overflow-y-auto ...">` with `SceneObjectsList`, `SelectionInspector` and `EditorShortcuts`.
- `src/features/editor-panel/components/scene-objects-list.tsx:48-57` (mlm-18): with nothing selected the objects section fills the panel (`min-h-80 flex-1`); with a selection the list is capped at `max-h-64` and the inspector is stacked below it, so the inspector and the list compete for the same height.
- `src/features/editor-panel/components/editor-shortcuts.tsx`: a `Collapsible` at the bottom of the panel (`mt-auto`), which also competes for height when expanded.

## Proposed approach

Summary (details in the plan):

1. Move the shortcuts reference out of the panel into the toolbar: a new icon-only `ToolbarButton` (`KEYBOARD` icon, tooltip "Teclado y ratón") opens a `Modal` (`~/components/primitive`) with the shortcuts list (`EDITOR_SHORTCUTS_LIST` from `~/features/editor-3d`). The component and its strings move from `editor-panel` to `editor-toolbar`.
2. Turn `EditorPanel` into a row of fixed-width (320px) columns: the properties column (the current `SelectionInspector`), rendered only when something is selected, then the objects column (always rendered, always at the right edge). The page grid becomes `grid-cols-[1fr_auto]`, so the panel is 320px or 640px wide and the 3D view takes the rest; R3F resizes the canvas with its container.
3. The objects list always fills its column (scrolling internally); the mlm-18 selected/unselected class switching is removed. Each column scrolls on its own.
4. Editor keyboard shortcuts ignore key events coming from inside an open dialog (`role="dialog"`/`"alertdialog"`), so Esc closes the shortcuts modal (or any other dialog) without clearing the selection, and other shortcuts don't act on the scene behind it (plan T3).

Rejected:

- Keep the shortcuts in the panel (e.g. a button at the bottom of the objects column): the user chose the toolbar.
- Animate the panel width change: the canvas would resize (and re-render) on every frame of the transition; an instant switch resizes it once.
- Overlay the properties column on the 3D view instead of narrowing it: the user asked for the 3D view to get narrower.

## Acceptance criteria

- [ ] With nothing selected, the panel is 320px wide and shows only the objects column ("Objetos"), which fills the full height under the toolbar; a long list scrolls inside it.
- [ ] Selecting an object, several objects or a group (from the list or the 3D view) adds a 320px properties column between the 3D view and the objects column (panel 640px); the objects column stays at the right edge with the same width, position and scroll position.
- [ ] Clearing the selection (click empty space in the 3D view) removes the properties column and the 3D view grows back.
- [ ] The properties column shows the same inspector as today for each selection kind (single object, multiple objects, group) and scrolls vertically on its own when taller than the window.
- [ ] After the panel width changes, the 3D view is not stretched or squashed, and clicking, dragging, resizing handles and box selection hit the right objects.
- [x] The panel no longer contains "Teclado y ratón". The toolbar has an icon-only keyboard button with the tooltip and accessible name "Teclado y ratón", on the right side of the toolbar (after the spacer, just before the account controls), visible for signed-in and anonymous users.
- [ ] Clicking it opens a modal titled "Teclado y ratón" with the same sections and shortcut rows as the old collapsible; it closes with its "Cerrar" button, with Esc and by clicking the backdrop.
- [ ] With an object selected, pressing Esc to close the modal keeps the selection (the properties column stays); while any dialog is open, editor shortcuts (Delete, Ctrl/⌘ + Z, B, M, paste…) don't act on the scene. With no dialog open, shortcuts work as before.
- [x] `docs/specs/editor-layout.md` describes the two-column panel and the shortcuts button/modal.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass; `pnpm script:detect-dead-code` reports no new unused files/exports.

QA note: the cases in `docs/qa/editor-panel.md` (TC-editor-panel-01 to 06) describe the mlm-18 layout and need rewriting for the two-column panel; `docs/qa/editor-toolbar.md` needs a case for the shortcuts button/modal.

## Open questions

All resolved (user answers, plan approved):

1. ~~**Position of the shortcuts button in the toolbar.**~~ **Resolved**: proposal accepted. On the right, after the flexible spacer and just before the account controls (sign out / "Iniciar sesión").
2. ~~**Editor keyboard shortcuts while a modal is open.**~~ **Resolved**: yes, block them, fixed in this task (plan T3 in scope). `useEditorShortcuts` (`src/features/editor-3d/shortcuts/use-editor-shortcuts.ts:21-53`) listens on `window` and only skips form fields, so Esc closing the shortcuts modal also ran `editorCommands.clearSelection()`; it must ignore key events from inside `role="dialog"`/`"alertdialog"`, and Esc closing the modal must not clear the selection.
3. ~~**Modal close button text.**~~ **Resolved**: "Cerrar" accepted.

## QA review

(qa writes it in the plan)
