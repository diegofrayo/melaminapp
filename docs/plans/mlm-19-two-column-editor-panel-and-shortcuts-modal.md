# mlm-19: Two-column editor panel and keyboard shortcuts modal

- **Task**: `docs/tasks/mlm-19-two-column-editor-panel-and-shortcuts-modal.md`
- **Type**: feature
- **Status**: in-review
- **Created**: 2026-10-19
- **Branch**: feat/mlm-19-two-column-editor-panel-and-shortcuts-modal
- **Ship**: branch + PR

## Goal

The side panel becomes a row of 320px columns. With nothing selected it is a single column with the objects list, filling the full height. When something is selected, a properties column (the selection inspector) appears between the 3D view and the objects column, the panel grows to 640px and the 3D view gets narrower; the objects column never moves. The "Teclado y ratón" reference leaves the panel: an icon-only button in the toolbar opens it in a modal.

## Context

- **Page** `src/features/pages/editor/editor.page.tsx:74`: `<div className="grid min-h-0 grid-cols-[1fr_320px] grid-rows-[minmax(0,1fr)]">` with the canvas `<section aria-label="3D editor" className="relative min-w-0">` and `<EditorPanel />`. The panel width is set by the page grid.
- **Panel** `src/features/editor-panel/editor-panel.tsx`: `<aside className="flex h-full flex-col overflow-y-auto border-l border-neutral-200 bg-white">` with `<SceneObjectsList />`, `<SelectionInspector />`, `<EditorShortcuts />`. Exported as `EditorPanel` from `src/features/editor-panel/index.ts`; takes no props.
- **Objects list** `src/features/editor-panel/components/scene-objects-list.tsx`: calls `useSelection()` (also needed for `selectedGroupId`). mlm-18 added `isNothingSelected` (`:48`) and the `classes` block (`:50-57`): section `min-h-80 flex-1` and list `flex-1` with nothing selected, list `max-h-64` otherwise. The `scrollToSelectedItem` effect (`:66-76`) scrolls the list to the selected row. `PanelSection` (`components/panel-section.tsx`) is `flex flex-col gap-2 border-b p-4` and accepts `className`.
- **Inspector** `src/features/editor-panel/components/selection-inspector.tsx`: returns `null` for `selection.kind === "none"`, `ObjectInspector` for one object, `ObjectsInspector` for several objects / a group. Each renders an `InspectorHeader` and several `PanelSection`s.
- **Shortcuts** `src/features/editor-panel/components/editor-shortcuts.tsx`: Base UI `Collapsible` (trigger with `KEYBOARD` icon + `content.shortcuts.title`, `mt-auto`), panel maps `EDITOR_SHORTCUTS_LIST` (from `~/features/editor-3d`, `shortcuts/editor-shortcuts-list.ts`) to sections with an `h3` and a `dl` of `ShortcutRow`s (`kbd` + action). Its only string is `shortcuts.title` ("Teclado y ratón") in `editor-panel.content.ts:47-49`.
- **Toolbar** `src/features/editor-toolbar/editor-toolbar.tsx`: one `h-12` row inside `Tooltip.Provider`: title, project slots, `FileActions` + `actions`, `HistoryButtons`, `InteractionModeButtons`, `AddObjectButtons`, a `flex-1` spacer, `accountControls`. Icon-only buttons use `components/toolbar-button.tsx` (`ToolbarButton`: `icon`, `label` = accessible name + tooltip, `onClick`). Strings in `editor-toolbar.content.ts` (key `editor-toolbar`).
- **Modal** `src/components/primitive/modal/modal.tsx` (exported from `~/components/primitive`): Base UI `Dialog` with `visible`, `className` (popup classes), `onCloseHandler` (called on Esc / backdrop click). Usage pattern: `src/features/pages/editor/components/sign-in-modal.tsx` (`Title as="h2"`, content, a right-aligned "Cerrar"/cancel `Button`).
- **Canvas** `src/features/editor-3d/scene/editor-canvas.tsx`: `<Box className="relative size-full overflow-hidden">` around R3F's `<Canvas>` (default `resize`, ResizeObserver-based), so the canvas and camera aspect follow the container size. Interactions read `gl.domElement.getBoundingClientRect()` (see `docs/specs/editor-layout.md`, "Canvas sizing"), so a narrower canvas needs no special handling.
- **Editor shortcuts** `src/features/editor-3d/shortcuts/use-editor-shortcuts.ts:21-75`: `keydown`/`paste` listeners on `window`; `isTypingInFormField(event.target)` (`:119-123`) is the only guard. Esc clears the selection (`:45-49`).

## Approach

1. **Shortcuts in the toolbar.** Move the shortcuts list into `editor-toolbar` and wrap it in a modal opened by a `ToolbarButton`. The toolbar already imports from `~/features/editor-3d`, which is where `EDITOR_SHORTCUTS_LIST` comes from, so no cross-feature import between the panel and the toolbar is needed. The panel loses the component and its string.
2. **Panel as columns.** `EditorPanel` renders a horizontal flex container of fixed-width columns (`w-80` = 320px, `shrink-0`, full height, each with its own `overflow-y-auto` and `border-l`): the properties column, only when `useSelection().kind !== "none"`, and then the objects column. The page grid switches to `grid-cols-[1fr_auto]`, so the panel's own width (320 or 640px) decides the 3D view's width. The width switch is instant (no CSS transition), so R3F resizes the canvas once per change.
3. **Objects list always fills its column.** The objects column contains only `SceneObjectsList`: its section always fills the column (`min-h-0 flex-1`) and the list always takes the remaining height (`flex-1`, `overflow-y-auto`). The mlm-18 `isNothingSelected` switching, the `max-h-64` cap and the `min-h-80` floor are removed.
4. **Shortcuts blocked inside dialogs.** Editor shortcuts ignore key events that come from inside an open dialog (`role="dialog"`/`"alertdialog"`), so Esc closes the modal without clearing the selection and no shortcut acts on the scene behind a dialog.

Rejected:

- Export `EditorShortcuts` from `editor-panel` and use it in the toolbar: makes the toolbar depend on the panel for something the panel no longer shows.
- Move the shortcuts list into `editor-3d` as a component: `editor-3d` is the 3D editor, its DOM help UI belongs to the toolbar that shows it.
- Panel width set by the page from the selection (`grid-cols-[1fr_640px]`): the page would read the selection only for layout; letting the panel size itself keeps that inside the panel.
- CSS width transition: resizes the WebGL canvas every frame.

## Out of scope

- Changes to the inspectors' content, the objects list items or drag-to-reorder.
- A resizable or collapsible panel, responsive/narrow-window layouts (on small windows the 3D view just gets narrower).
- A keyboard shortcut to open the shortcuts modal, or changes to the shortcuts list content.
- Rewriting `docs/qa/editor-panel.md` / `docs/qa/editor-toolbar.md` (QA's job; see the note in the task).

## Open questions

All resolved (see the task file):

1. ~~Position of the shortcuts button in the toolbar.~~ **Resolved**: right side, after the `flex-1` spacer, just before the account controls (T1 step 3).
2. ~~Whether to make editor shortcuts ignore events from inside an open dialog in this task.~~ **Resolved**: yes, T3 is in scope; Esc closing the modal must not clear the selection.
3. ~~Modal close button text.~~ **Resolved**: "Cerrar".

## Tasks

### T1: Shortcuts button and modal in the toolbar

- **Status**: done
- **Notes**: As planned. The modal popup is a flex column (`max-h-[85dvh] w-[28rem] max-w-[calc(100vw-2rem)]`); only the list area scrolls, so the title and "Cerrar" stay visible. A `ToolbarSeparator` sits between the shortcuts button and the account controls.
- **Files**:
  - `src/features/editor-toolbar/components/shortcuts-list.tsx` (create)
  - `src/features/editor-toolbar/components/shortcuts-button.tsx` (create)
  - `src/features/editor-toolbar/editor-toolbar.tsx` (edit)
  - `src/features/editor-toolbar/editor-toolbar.content.ts` (edit)
  - `src/features/editor-panel/components/editor-shortcuts.tsx` (delete)
  - `src/features/editor-panel/editor-panel.tsx` (edit)
  - `src/features/editor-panel/editor-panel.content.ts` (edit)
- **Depends on**: none
- **Steps**:
  1. `shortcuts-list.tsx`: `ShortcutsList` (no props), the body of the old `Collapsible.Panel`: the `EDITOR_SHORTCUTS_LIST` sections (`h3` title + `dl` grid) and `ShortcutRow`, same markup and classes, no collapsible and no `mt-auto`/border/padding of its own.
  2. `shortcuts-button.tsx`: `ShortcutsButton` (no props) owns `isOpen` state; renders a `ToolbarButton` (`icon="KEYBOARD"`, `label={content.shortcuts.title.value}`) that opens a `Modal` (`visible={isOpen}`, `onCloseHandler` closes it). Modal content, following `sign-in-modal.tsx`: `Title as="h2"` "Teclado y ratón", the `ShortcutsList` in a scrollable area (the popup must fit the viewport, e.g. `max-h-[85dvh]` with the list area `overflow-y-auto`), and a right-aligned `Button` "Cerrar". Popup width wide enough that rows don't wrap awkwardly (e.g. `w-[28rem] max-w-[calc(100vw-2rem)]`); same border/rounded/shadow/padding classes as the other modals.
  3. `editor-toolbar.tsx`: render `<ShortcutsButton />` after the `flex-1` spacer, before the `accountControls` box, separated from it by a `ToolbarSeparator`. It is always rendered (not a slot).
  4. `editor-toolbar.content.ts`: add `shortcuts: { title: "Teclado y ratón", close: "Cerrar" }`.
  5. Remove `EditorShortcuts` from `editor-panel.tsx`, delete `editor-shortcuts.tsx`, remove `shortcuts` from `editor-panel.content.ts`.
- **Acceptance criteria**:
  - [ ] The toolbar shows a keyboard icon button with tooltip and `aria-label` "Teclado y ratón" (signed in and anonymous).
  - [ ] Clicking it opens a modal titled "Teclado y ratón" listing every section and row of `EDITOR_SHORTCUTS_LIST`, styled as before (keys in `kbd` boxes, actions beside them).
  - [ ] The modal closes with "Cerrar", Esc and a backdrop click, and reopens with the same content; on a short window (~600px tall) the list scrolls inside the modal and "Cerrar" stays reachable.
  - [ ] The panel no longer shows "Teclado y ratón"; `editor-shortcuts.tsx` and the panel's `shortcuts` strings are gone.
  - [ ] `pnpm build:ts` and `pnpm lint` pass.

### T2: Two-column panel

- **Status**: done
- **Notes**: Column accessible names reuse the existing strings (`inspector.properties` "Propiedades", `objectsList.title` "Objetos") on `role="region"` boxes, so no new `columns.*` strings were added. Not checked in a browser (no visual run in this session): canvas aspect, hit testing and scroll behaviour need QA's manual check.
- **Files**:
  - `src/features/editor-panel/editor-panel.tsx` (edit)
  - `src/features/editor-panel/components/scene-objects-list.tsx` (edit)
  - `src/features/pages/editor/editor.page.tsx` (edit)
- **Depends on**: T1
- **Steps**:
  1. `editor-panel.tsx`: read `useSelection()` from `~/features/editor-3d`. Render the `<aside>` (keep `bg-white`, full height, `min-h-0`) as a horizontal flex row (no scrolling on the aside itself) with:
     - when `selection.kind !== "none"`: a properties column (`w-80 shrink-0`, full height, `overflow-y-auto`, `border-l border-neutral-200`, `aria-label` from content, see step 4) containing `<SelectionInspector />`;
     - always: the objects column (`w-80 shrink-0`, full height, `flex flex-col`, `min-h-0`, `border-l border-neutral-200`) containing `<SceneObjectsList />`.
     No CSS transition on width.
  2. `scene-objects-list.tsx`: remove `isNothingSelected` and its NOTE; the section always gets `min-h-0 flex-1` and the list always `flex flex-col gap-0.5 overflow-y-auto pr-2 flex-1` (drop `max-h-64`/`min-h-80`). Keep `useSelection()` for `selectedGroupId` and keep the `scrollToSelectedItem` effect.
  3. `editor.page.tsx:74`: `grid-cols-[1fr_320px]` → `grid-cols-[1fr_auto]` (keep `min-h-0` and `grid-rows-[minmax(0,1fr)]`). The canvas section keeps `min-w-0`.
  4. Accessible names for the two columns (`aria-label` on each column element), strings in `editor-panel.content.ts`: proposed `columns.properties` "Propiedades" and `columns.objects` "Objetos" (the inspector already has `inspector.properties` "Propiedades" and `objectsList.title` "Objetos"; reuse them instead if that reads fine).
- **Acceptance criteria**:
  - [ ] With nothing selected the panel is 320px wide with only the objects column, which spans the full height under the toolbar; a long list (30+ rows) scrolls inside the column and the "Objetos" title stays in place.
  - [ ] Selecting one object, several objects or a group (from the list or the 3D view) shows the properties column (320px) to the left of the objects column; the panel is 640px; the objects column's left edge, width and list scroll position don't change.
  - [ ] Clearing the selection removes the properties column at once and the 3D view widens back.
  - [ ] The properties column scrolls on its own when the inspector is taller than the window (e.g. a group inspector on a ~700px tall window); the objects column doesn't move when it scrolls.
  - [ ] Selecting an object in the 3D view whose row is far down the list scrolls the list to that row.
  - [ ] After each width change the 3D view isn't distorted (a cube looks like a cube) and clicking/dragging objects, resize handles and box selection still hit under the pointer.
  - [ ] `pnpm build:ts` and `pnpm lint` pass.

### T3: Editor shortcuts ignore events from open dialogs

- **Status**: done
- **Notes**: `shouldIgnoreEvent(target)` = `isTypingInFormField || isInsideDialog`; `isInsideDialog` uses `closest('[role="dialog"], [role="alertdialog"]')`. Confirmed Base UI 1.9 sets those roles (`dialog/root/useRenderDialogRoot`). Also applies to the existing new-scene AlertDialog and the sign-in modal.
- **Files**: `src/features/editor-3d/shortcuts/use-editor-shortcuts.ts` (edit)
- **Depends on**: T1
- **Steps**:
  1. In `handleKeyDown` and `handlePaste`, also return early when `event.target` is inside an element with `role="dialog"` or `role="alertdialog"` (Base UI's `Dialog.Popup` / `AlertDialog.Popup` render those roles; confirm in the DOM). Put the check next to `isTypingInFormField` (e.g. a `isInsideDialog(target)` util) with a `// NOTE:` on why. Update the hook's leading comment.
- **Acceptance criteria**:
  - [ ] With an object selected, opening the shortcuts modal and pressing Esc closes the modal and the object stays selected (properties column still shown).
  - [ ] With the modal open, Delete/Backspace, Ctrl/⌘ + Z, B and M do nothing to the scene or the modes.
  - [ ] With no dialog open, all editor shortcuts work as before (Esc leaves box selection, then clears the selection).

### T4: Documentation

- **Status**: done
- **Notes**: Added a "Keyboard shortcuts and dialogs" section to `editor-layout.md` for T3.
- **Files**:
  - `docs/specs/editor-layout.md` (edit)
  - `CLAUDE.md` (edit, Architecture section only)
- **Depends on**: T1, T2, T3
- **Steps**:
  1. `editor-layout.md`: "Main files": page grid is `grid-cols-[1fr_auto]` (the panel sizes itself); `EditorPanel` description (two columns); add `components/shortcuts-button.tsx` / `components/shortcuts-list.tsx` and the new `shortcuts.*` strings under the toolbar. "Toolbar": add the shortcuts button at its position in the left-to-right list. "Side panel": replace the mlm-18 paragraph with the two-column layout (320px columns, properties column only with a selection and placed before the objects column, panel 320/640px, each column scrolls on its own, objects list always fills its column). "Canvas sizing": the canvas also resizes when the panel width changes (instant switch, no transition, why). Mention that editor shortcuts ignore events from open dialogs (T3).
  2. `CLAUDE.md`, Architecture: the "Editor panel" paragraph (objects column + properties column, no shortcuts list) and the "Editor toolbar" paragraph (shortcuts button/modal). Don't edit other sections.
- **Acceptance criteria**:
  - [ ] `docs/specs/editor-layout.md` matches the implementation (no mention of the collapsible shortcuts, `max-h-64`, `min-h-80` or `grid-cols-[1fr_320px]`).
  - [ ] `CLAUDE.md` Architecture describes the panel and toolbar as implemented.

## QA review

(filled by qa)
