# Editor layout

How the editor page (`/project/[projectId]`) is laid out: a full-width toolbar on top, the 3D view and the side panel below it.

## Main files

- `src/features/pages/editor/editor.page.tsx`: the layout. `<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">`: row 1 is `EditorToolbar`, row 2 a `grid min-h-0 grid-cols-[1fr_320px] grid-rows-[minmax(0,1fr)]` with the canvas `<section>` and `EditorPanel`; the explicit `minmax(0,1fr)` row lets the canvas and panel shrink when the toolbar grows (error row) or the window gets shorter, since an implicit `auto` row would keep the canvas's pixel height. It fills the toolbar's slots and owns the toolbar's error message.
- `src/features/editor-toolbar/`: the top bar (DOM only, imports the editor only from `~/features/editor-3d`).
  - `editor-toolbar.tsx`: `EditorToolbar`, the row layout, separators and the error row.
  - `components/scene-actions.tsx`: `FileActions` (new scene + confirmation dialog, import, export, copy JSON), `HistoryButtons` (undo/redo), `InteractionModeButtons` (box selection, moving mode).
  - `components/add-object-buttons.tsx`: one icon-only button per `getObjectDefinitions()` entry, in registry order.
  - `components/toolbar-button.tsx`: icon-only `GHOST` `SM` button with `aria-label` and a `Tooltip`, optional `aria-pressed` for toggles. `components/toolbar-separator.tsx`: the thin vertical separator.
  - `editor-toolbar.content.ts` (key `editor-toolbar`): app title, scene action labels, the add-buttons group label.
- `src/features/pages/editor/components/`: the page's slot contents: `project-controls.tsx`, `projects-link.tsx`, `sync-project-button.tsx`, `account-controls.tsx`.
- `src/features/editor-panel/editor-panel.tsx`: `EditorPanel` (no props): objects list, selection inspector, shortcuts list.
- `src/components/primitive/tooltip/`: the `Tooltip` primitive.

## Toolbar

A single row (`h-12`) that never wraps; on a narrow window it scrolls horizontally, and the project name block (`min-w-24`, `max-w-64`) truncates first. Left to right:

1. "Melamina 3D" (`h1`).
2. `projectControls` slot → `ProjectControls`: the project name (double-click to rename) with, for signed-in users, the status line under it (one line, truncated, amber dot while there are unsaved changes, full text in a tooltip) and "Guardar" beside it (Ctrl/⌘ + S, tooltip "Guardar proyecto (Ctrl/⌘ + S)"; the first save opens the name popover anchored to it). Anonymous users only see the name.
3. `projectsLink` slot → `ProjectsLink`: folder link to `/`, signed-in users only.
4. `FileActions` (new scene, import, export, copy JSON) followed by the `actions` slot → `SyncProjectButton` (signed-in users with a saved project; pings while the draft is out of sync).
5. `HistoryButtons`: undo, redo (disabled when there's nothing to undo/redo).
6. `InteractionModeButtons`: box selection, moving mode (pressed style + `aria-pressed`).
7. `AddObjectButtons`: one icon per object type (`role="group"`, `aria-label` "Añadir"); each button's accessible name and tooltip are the definition's `label`, click → `editorCommands.addObject(type)`.
8. A flexible spacer, then the `accountControls` slot → `AccountControls`: sign out (icon) or "Iniciar sesión". It also loads the session for the whole editor and owns the sign-in modal.

Other slots: `exportFileName` (the project name, used for the exported file; unsaved scenes use the date) and `onNewScene` (signed-in users only: opens `/project/new` instead of clearing the scene).

### Separators and empty slots

Separators sit between groups. The `projectControls` and `projectsLink` slots are wrapped in `peer/project` / `peer/projects-link` boxes with `empty:hidden`, and the separator after each uses `peer-empty/...:hidden`, so a slot that renders nothing (e.g. `ProjectsLink` when signed out) doesn't leave two adjacent separators. A new optional slot should follow the same pattern.

### Error row

A full-width red row under the toolbar, rendered only while there is an error. It shows the scene import error (owned by the toolbar, reported by `FileActions`) or, when there is none, the page's `errorMessage`.

The page builds `errorMessage` from `ProjectControls` (save/rename errors) and `SyncProjectButton` (sync errors): both report through `onErrorMessageChange(message)`, with an empty string on success. The page keeps the latest non-empty message and its source; an empty message only clears the error if it came from the same control, so e.g. a successful cloud autosave doesn't hide a sync error.

## Tooltips

`Tooltip` (`~/components/primitive`) wraps Base UI's tooltip: `<Tooltip content="…" side?="bottom">` around one trigger element, which is passed through Base UI's `render`, so no wrapper element is added and the trigger keeps its own props, ref and disabled state (e.g. the save button's ref used by Ctrl/⌘ + S and the name popover). `Tooltip.Provider` (300 ms delay) wraps the toolbar row, so moving between adjacent buttons shows the next tooltip instantly.

Use it for icon-only buttons and truncated text instead of the native `title`. Every control in the toolbar uses it; the side panel's buttons still use `title`.

Browsers don't fire pointer events on `disabled` buttons, so a disabled button (undo/redo, "Guardar" with nothing to save) may not show its tooltip on hover.

## Side panel

`EditorPanel` takes no props and renders, top to bottom: the objects list ("Objetos", drag-to-reorder), the selection inspector and the shortcuts list ("Teclado y ratón"). It scrolls vertically on its own. With nothing selected, the objects section grows (`flex-1`) to fill the panel's free height down to the shortcuts, and its list (`flex-1`) scrolls internally. The height floor is on the section (`min-h-80`, 16rem of list plus title and padding), not on the list: the explicit min height replaces the flex item's default `min-height: auto`, so the section can shrink below its content instead of growing to the full list height, and on short windows it stops at that floor and the panel scrolls instead; with a selection, the list is capped at `max-h-64` and the inspector is shown below it.

## Canvas sizing

The 3D view starts below the toolbar. Interactions compute pointer positions from `gl.domElement.getBoundingClientRect()`, and R3F resizes the canvas with its container, so the toolbar's height (including the error row appearing) needs no special handling.

## Extending

- A new scene action: add it to the matching group in `scene-actions.tsx` using `ToolbarButton`, with its label in `editor-toolbar.content.ts`.
- A page-specific control (needs session/projects): add a slot prop to `EditorToolbar` and fill it from `editor.page.tsx`, so the toolbar never depends on how projects or sessions work.
- A new object type gets its add button automatically once it's registered in `objects/registry.ts` (its `icon` and `label`).
