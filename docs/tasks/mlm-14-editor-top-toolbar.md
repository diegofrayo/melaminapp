# mlm-14: Move the editor panel header to a top toolbar, with icon-only add buttons

- **ID**: mlm-14
- **Type**: feature
- **Status**: in-review
- **Created**: 2026-10-19
- **Source**: user request
- **Size**: large
- **Ship**: branch + PR
- **Branch**: feat/mlm-14-editor-top-toolbar
- **Plan**: `docs/plans/mlm-14-editor-top-toolbar.md`
- **Shipped**: https://github.com/diegofrayo/melamina-3d/pull/4 (T1–T3: 525ed2e, T4–T5: 783fda5)
- **Started**: 2026-10-19 13:43
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

The user attached a screenshot of the top of the editor side panel (header with "Melamina 3D", the projects and sign-out buttons; the project name "Closet externo" with its sync status and the "Guardar" button; the row of icon buttons; and the "AÑADIR" section with one full-width button per object type) and wrote:

"all this section must be moved from the editor panel to a new toolbar at the top of the app
for the "Añadir" section, in the new toolbar, only create buttons for each type of object and only display the icon, not the label and the plus icon, but each button has to display a tooltip with the object name"

## Problem

Everything the user wants moved is rendered at the top of the right side panel, so it takes vertical space from the objects list and inspectors:

- `src/features/editor-panel/editor-panel.tsx:40-58`: the `<header>` with the `appTitle` "Melamina 3D" (`Title`), the `accountControls` slot, the `projectControls` slot and `EditorToolbar`; then `<ObjectLibrary />` (line 58).
- `src/features/editor-panel/components/editor-toolbar.tsx`: the icon row. Buttons in order: undo (`editorCommands.undo`), redo (`editorCommands.redo`), box selection toggle (`toggleBoxSelection`), moving mode toggle (`toggleMovingMode`), new scene (`FILE_PLUS`, confirmation `AlertDialog`, then `onNewScene` or `editorCommands.clearScene`), import scene (`UPLOAD`, hidden file input → `editorCommands.importSceneFile`), export scene (`DOWNLOAD`, `downloadTextFile` with `editorQueries.exportSceneFile()`), copy scene JSON (`COPY`/`CHECK`, `copyToClipboard`), then the page's `actions` slot (the `SyncProjectButton`, `CLOUD_DOWNLOAD`, only for a signed-in user's saved project), and a red error line (import error or the sync error from `toolbarErrorMessage`). Labels are shown with the native `title` attribute.
- `src/features/editor-panel/components/object-library.tsx`: the "Añadir" `PanelSection`, one full-width `PRIMARY` button per `getObjectDefinitions()` entry with a `PLUS` icon, the definition `label` and its `icon`; click → `editorCommands.addObject(type)`.
- The slots are filled by `src/features/pages/editor/editor.page.tsx:46-53`: `AccountControls` (projects link `FOLDER` + sign out `LOG_OUT`, or "Iniciar sesión"; it also loads the session), `ProjectControls` (name with double-click rename, status line with amber dot, "Guardar" + Ctrl/⌘+S, new-project name popover, cloud autosave), `SyncProjectButton`. The page is a two-column grid (`grid-cols-[1fr_320px]`) with no top bar.

There is no tooltip component in the project (`src/components/primitive/` has no `tooltip`; nothing in `src/` uses Base UI's `Tooltip`).

## Proposed approach

Summary (details and task breakdown in the plan):

- New `Tooltip` primitive in `src/components/primitive/tooltip/` wrapping Base UI's `Tooltip`.
- New feature `src/features/editor-toolbar/` (`EditorToolbar`, its own `editor-toolbar.content.ts`) that takes over the panel's header: app title, the page slots (account, project, extra actions, error message, export file name, `onNewScene`), the scene actions row (moved from the panel's `editor-toolbar.tsx`) and an icon-only add button per object type with a tooltip showing the definition `label` (already from each object's `*.content.ts`). It talks to the editor only through `~/features/editor-3d` (`editorCommands`, `editorQueries`, hooks, `getObjectDefinitions`).
- The editor page renders the toolbar as a full-width row above the canvas and the panel; the panel loses its header, `ObjectLibrary` and the slot props, and keeps the objects list, inspectors and shortcuts.
- `ProjectControls` is adapted to a single horizontal row. `AccountControls` is split so the projects link and the sign-out/sign-in button can sit at different places in the toolbar (see the order below).
- Order, left to right (user's decision): "Melamina 3D" → project name + status + "Guardar" → projects link → new scene, import, export, copy JSON, sync → undo, redo → box selection, moving mode → the 5 add buttons → (flexible spacer) → sign out, or "Iniciar sesión" when signed out, at the far right. Thin separators between those groups.
- Sync status truncated on one line with the full text in a tooltip, amber dot kept; tooltips on every icon-only button; a single non-wrapping row that scrolls horizontally on narrow windows; one red error row under the toolbar.

Rejected:
- Keeping the toolbar inside `editor-panel/` and rendering it from the page: the panel feature would export two unrelated layout pieces; a separate feature keeps "panel" meaning the side panel.
- Rendering the toolbar inside `EditorCanvas`'s section (over the 3D view only): the user asked for the top of the app, and the account/project controls are not part of the 3D view.
- Native `title` attributes for the add buttons: the user asked for a tooltip; `title` is slow, unstyled and not shown on keyboard focus.

## Acceptance criteria

- [x] On `/project/<id>`, a toolbar spans the full width at the top of the page, above both the 3D view and the side panel; the 3D view and panel fill the remaining height with no page scroll.
- [x] The toolbar contains, left to right: "Melamina 3D"; the project name (double-click renames), its status (with the amber dot when there are unsaved changes) and "Guardar" for signed-in users; the projects link (signed-in only); new scene, import, export, copy JSON, and the sync button when it applies; undo, redo; box selection, moving mode; the 5 add buttons; and at the far right sign out (or "Iniciar sesión" when signed out). Groups are separated by thin separators. Each one behaves exactly as it does in the panel today (undo/redo disabled states, toggle pressed states, new-scene dialog, import error, Ctrl/⌘+S, new-project popover anchored to "Guardar", sync dialog and ping dot, cloud autosave).
- [x] The toolbar has one button per registered object type (Tablero, Riel telescópico, Forma, Cinta métrica, Texto, in registry order) showing only the type icon (no label, no plus icon). Hovering or keyboard-focusing one shows a tooltip with the object name; clicking it adds that object, like the old "Añadir" buttons (one undo step).
- [x] Each add button has an accessible name equal to the object name.
- [x] The side panel no longer shows the header, the icon row or the "Añadir" section; it starts with "Objetos" and keeps the objects list, inspectors and "Teclado y ratón" unchanged.
- [x] Error messages (scene import error, sync error, save error) are shown in a single full-width red row directly below the toolbar, only while there is an error.
- [x] The sync status is shown on one line, truncated with an ellipsis, with the full text in a tooltip; the amber dot stays.
- [x] Every icon-only button in the toolbar (and "Guardar", with "Guardar (Ctrl/⌘ + S)") shows its label in a tooltip on hover and keyboard focus; none uses a native `title`.
- [x] On a narrow window the toolbar stays a single row and scrolls horizontally (no wrapping); the project name truncates.
- [ ] Resizing the browser keeps the 3D view correctly sized; box selection, dragging and the right-click menu still hit the right objects (canvas no longer starts at the top of the viewport).
- [x] All toolbar text comes from `*.content.ts` files; no strings inline in components. The panel's dictionary no longer contains the moved keys.
- [x] `src/features/editor-panel/components/object-library.tsx` and `src/features/editor-panel/components/editor-toolbar.tsx` no longer exist; nothing outside `src/features/editor-toolbar/` and the editor page uses the toolbar; `pnpm script:detect-dead-code` reports nothing new.
- [x] `docs/specs/editor-layout.md` describes the toolbar and panel layout, and `CLAUDE.md`'s Architecture section has a line about `src/features/editor-toolbar/`.
- [x] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

All resolved (2026-10-19, plan approved by the user):

1. ~~Order and grouping inside the toolbar.~~ **Resolved**: user's words: "\"Melamina 3D\", then the project name with its status and \"Guardar\", 'projects' button, new, import, export, copy JSON and sync, Then undo/redo, then box selection and moving mode, then the 5 add buttons, sign-out button". Separators between groups; a flexible spacer pushes sign out / "Iniciar sesión" to the far right.
2. ~~The long sync status message.~~ **Resolved**: proposed default accepted (one line, truncated with ellipsis, full text in a tooltip, amber dot kept).
3. ~~Tooltips on the other icon buttons.~~ **Resolved**: proposed default accepted (every icon-only button uses `Tooltip` instead of `title`, keeps `aria-label`; "Guardar" gets "Guardar (Ctrl/⌘ + S)" as a tooltip).
4. ~~Narrow screens.~~ **Resolved**: proposed default accepted (single row, horizontal scroll, project name truncates first).
5. ~~Where error messages go.~~ **Resolved**: proposed default accepted (one full-width red row directly below the toolbar, only while there is an error).

## QA review

(for large tasks qa writes it in the plan)
