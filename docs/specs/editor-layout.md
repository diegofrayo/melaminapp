# Editor layout

How the editor page (`/project/[projectId]`) is laid out: a full-width toolbar on top, the 3D view and the side panel below it.

## Supported viewports

The app is a desktop tool and is not meant to be responsive.

- The smallest supported resolution is **1024x768**. The layout only has to look acceptable at that size and above; layout problems below it are out of scope (don't file or fix them).
- The user checks 1024x768 by hand from time to time.
- **Exception**: the viewer (`/viewer/[projectId]`, `docs/specs/scene-viewer.md`) and the projects list (`/`) must work on phones, at 440px wide. The rest of the app, including the editor, stays desktop-only.
- **Below 1024px the editor is replaced** by a message with the account controls (see "Narrow windows"), which must also work at 440px wide. The templates pages (`/templates`, `/templates/<id>`) do the same with their own message, and the home page hides their link (`templates-admin.md`).
- Manual test cases in `docs/qa/` and future automated browser checks assume **2048x1144**. The agent never checks the app in a browser.

## Main files

- `src/features/pages/editor/editor.page.tsx`: `EditorPage` picks between the editor and the "not supported" screen (see "Narrow windows"), and its `EditorWorkspace` subcomponent is the layout. `<main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden">`: row 1 is `EditorToolbar`, row 2 a `grid min-h-0 grid-cols-[1fr_auto] grid-rows-[minmax(0,1fr)]` with the canvas `<section>` (`min-w-0`, itself a `grid-rows-[minmax(0,1fr)_auto]` grid: `EditorCanvas`, then `EditorBottomToolbar`) and `EditorPanel`; the `auto` column lets the panel size itself (a fixed 640px) and the 3D view takes the rest; the explicit `minmax(0,1fr)` row lets the canvas and panel shrink when the toolbar grows (error row) or the window gets shorter, since an implicit `auto` row would keep the canvas's pixel height. It fills the toolbar's slots and owns the toolbar's error message.
- `src/features/editor-toolbar/`: the top bar (DOM only, imports the editor only from `~/features/editor-3d`).
  - `editor-toolbar.tsx`: `EditorToolbar`, the row layout, separators and the error row.
  - `components/scene-actions.tsx`: `FileActions` (new scene + confirmation dialog, import, export, copy JSON), `HistoryButtons` (undo/redo), `InteractionModeButtons` (box selection, moving mode, Medir).
  - `components/add-object-buttons.tsx`: one icon-only button per `getCreatableObjectDefinitions()` entry (guide lines are left out), in registry order.
  - `editor-bottom-toolbar.tsx`: `EditorBottomToolbar`, the bar under the 3D view (see "Bottom toolbar"); `components/distance-input.tsx` (`DistanceInput`: label + focused millimeters input, Enter/Esc callbacks); texts in `editor-bottom-toolbar.content.ts` (key `editor-bottom-toolbar`).
  - `components/project-notes-button.tsx`: `ProjectNotesButton`, the "Notas" button and the notes `Modal`; `project-notes-view.tsx` (view mode), `project-notes-markdown.tsx` (the notes rendered with `react-markdown`) and `project-notes-editor.tsx` (edit mode, native `<textarea>` since there's no textarea primitive); texts in `project-notes.content.ts` (key `project-notes`).
  - `components/cutlist-button.tsx`: `CutlistButton`, the "Lista de cortes" button and the cutlist `Modal`; `cutlist-content.tsx`, `cutlist-table.tsx`, `cutlist-template-select.tsx`, `utils/cutlist.ts`, `utils/cutlist-table.ts`; texts in `cutlist.content.ts` (key `cutlist`). See `docs/specs/cutlist.md`.
  - `components/shortcuts-button.tsx`: `ShortcutsButton`, the keyboard `ToolbarButton` that opens the "Teclado y ratón" `Modal`; `components/shortcuts-list.tsx`: `ShortcutsList`, the sections and rows of `EDITOR_SHORTCUTS_LIST` (`~/features/editor-3d`) shown in it.
  - `components/toolbar-button.tsx`: icon-only `GHOST` `SM` button with `aria-label` and a `Tooltip`, optional `aria-pressed` for toggles. `components/toolbar-separator.tsx`: the thin vertical separator.
  - `editor-toolbar.content.ts` (key `editor-toolbar`): app title, scene action labels, the add-buttons group label, `shortcuts.title`/`shortcuts.close` for the shortcuts button and modal.
- `src/features/pages/editor/components/`: the page's slot contents: `project-controls.tsx`, `projects-link.tsx`, `project-viewer-link.tsx`, `account-controls.tsx`.
- `src/features/editor-panel/editor-panel.tsx`: `EditorPanel` (no props): the properties column (selection inspector, or an empty state titled "Ningún objeto seleccionado" when nothing is selected) and the objects column.
- `src/components/primitive/tooltip/`: the `Tooltip` primitive.

## Tab title

A saved project's tab is titled `<project name> - Melaminapp` (`getEditorPageMetadata`, `src/features/pages/editor/editor.metadata.ts`). The route's `generateMetadata` sets it on the server from `loadEditorPage`, which is wrapped in React's `cache` so the metadata and the page share one backend request. `EditorWorkspace` keeps `document.title` in sync with the current project's name, so it also changes after the first save and after a rename. New projects and anonymous users keep the default "Melaminapp".

## Narrow windows

`EditorPage` asks `useIsEditorSupported` (`hooks/use-is-editor-supported.ts`, `matchMedia("(min-width: 1024px)")`) whether the window fits the editor. The value is `null` on the server and during hydration, so the page renders nothing until the width is known and neither view flashes.

- **1024px and above**: `EditorWorkspace`, the editor.
- **Below 1024px**: `EditorUnsupportedScreen` (`components/editor-unsupported-screen.tsx`, texts in `editor-unsupported-screen.content.ts`), a centered message that replaces the whole editor. It's how a phone user signs in and reaches the projects list, since `/` sends anonymous users to `/project/<uuid>`. Signed out: the message, the sign-in hint and "Iniciar sesión". Signed in: the message, "Ver mis proyectos" (link to `/`) and sign out. When the page has a `savedProject`, it also shows "Ver la escena", which opens `/viewer/<id>` in a new tab. New projects don't get it, since the viewer would show a 404, and neither do signed-out users, because the loader only returns the project to its owner. It reuses `AccountControls`, which loads the session and owns the sign-in modal. Until the session loads, it trusts the `isSignedIn` of the server.

Key invariants:

- A window that opens narrow (a phone) never mounts `EditorWorkspace`, so there's no canvas or autosave, and the draft and the cloud project are untouched.
- Once mounted, `EditorWorkspace` is never unmounted by a resize, only hidden (`hidden`, otherwise `contents`). Mounting it again would run `useSceneAutosave` with the `savedProject` of the page load, which is older than anything saved since, so it would report a false conflict with the draft.
- While `EditorWorkspace` is hidden, its keyboard shortcuts are off: `useEditorShortcuts({ isEnabled })` (through `EditorCanvas`'s `areShortcutsEnabled`) and `useSaveShortcut` (Ctrl/⌘ + S, `hooks/use-save-shortcut.ts`, through `ProjectControls`) don't register their `window` listeners, so no key changes a scene the user can't see. A new `window` shortcut must follow the same rule.

## Toolbar

A single row (`h-12`) that never wraps; on a narrow window it scrolls horizontally, and the project name block (`min-w-24`, `max-w-64`) truncates first. Left to right:

1. "Melaminapp" (`h1`).
2. `projectControls` slot → `ProjectControls`: the project name (double-click to rename) with, for signed-in users, the status line under it (one line, truncated, amber dot while there are unsaved changes, full text in a tooltip) and "Guardar" beside it (Ctrl/⌘ + S, tooltip "Guardar proyecto (Ctrl/⌘ + S)"; the first save opens the name popover anchored to it). Anonymous users only see the name.
3. `projectsLink` slot → `ProjectsLink`: folder link to `/`, signed-in users only.
4. `FileActions` (new scene, import, export, copy JSON) followed by the `actions` slot → `ProjectViewerLink` (eye icon, tooltip "Ver la escena", opens `/viewer/<id>` in a new tab; see `docs/specs/scene-viewer.md`), for signed-in users with a saved project only.
5. `HistoryButtons`: undo, redo (disabled when there's nothing to undo/redo).
6. `InteractionModeButtons`: box selection, moving mode, Medir (`MEASURE_TOOL` ruler-dimension-line icon, tooltip "Medir (L): …"), with pressed style + `aria-pressed`; only one can be on.
7. `AddObjectButtons`: one icon per object type (`role="group"`, `aria-label` "Añadir"); each button's accessible name and tooltip are the definition's `label`, click → `editorCommands.startPlacement(type)` (the next click on the 3D view inserts it; see "Placement mode" in `editor-interactions.md`). The button of the placement in progress is pressed (`isPressed`, `aria-pressed`) and clicking it again cancels; another add button switches type. After them, a separator and `PresetsButton`, which opens the "Plantillas" modal (see `presets.md`).
8. A flexible spacer, then `ShortcutsButton`: keyboard icon, tooltip and accessible name "Teclado y ratón", always rendered. It opens a `Modal` titled "Teclado y ratón" with `ShortcutsList` (scrolls inside the popup, which is capped at `max-h-[85dvh]`) and a "Cerrar" button; Esc and a backdrop click also close it.
9. A separator, then the `accountControls` slot → `AccountControls`: sign out (icon) or "Iniciar sesión". It also loads the session for the whole editor and owns the sign-in modal.

Other slots: `exportFileName` (the project name, used for the exported file; unsaved scenes use the date) and `onNewScene` (signed-in users only: opens `/project/new` instead of clearing the scene).

`variant` (`"project"` by default, also on `EditorBottomToolbar`): `"template"` is the editor of a template (`/templates/<id>`, `templates-admin.md`). It hides item 4 (`FileActions` and the `actions` slot, with the separator after them) and `PresetsButton` (with its separator); in the bottom bar it hides "Notas", "Lista de cortes" and "Tableros". That page fills `projectControls` with `TemplateControls` and `projectsLink` with the back link to `/templates`.

### Separators and empty slots

Separators sit between groups. The `projectControls` and `projectsLink` slots are wrapped in `peer/project` / `peer/projects-link` boxes with `empty:hidden`, and the separator after each uses `peer-empty/...:hidden`, so a slot that renders nothing (e.g. `ProjectsLink` when signed out) doesn't leave two adjacent separators. A new optional slot should follow the same pattern.

### Error row

A full-width red row under the toolbar, rendered only while there is an error. It shows the scene import error (owned by the toolbar, reported by `FileActions`) or, when there is none, the page's `errorMessage`.

The page's `errorMessage` comes from `ProjectControls` (save/rename errors), which reports through `onErrorMessageChange(message)`, with an empty string on success. A new control that reports errors must not let its successes clear another control's error (keep the message's source, as the page did while the cloud sync button existed).

## Tooltips

`Tooltip` (`~/components/primitive`) wraps Base UI's tooltip: `<Tooltip content="…" side?="bottom">` around one trigger element, which is passed through Base UI's `render`, so no wrapper element is added and the trigger keeps its own props, ref and disabled state (e.g. the save button's ref used by Ctrl/⌘ + S and the name popover). A `\n` in `content` starts a new line (`whitespace-pre-line`). `Tooltip.Provider` (300 ms delay) wraps the toolbar row, so moving between adjacent buttons shows the next tooltip instantly.

Use it for icon-only buttons and truncated text instead of the native `title`. Every control in the toolbar uses it; the side panel's buttons still use `title`.

Browsers don't fire pointer events on `disabled` buttons, so a disabled button (undo/redo, "Guardar" with nothing to save) may not show its tooltip on hover.

## Side panel

`EditorPanel` takes no props and is a row of fixed-width columns (`w-80` = 320px, `shrink-0`, full height, `border-l`, each a `role="region"` with an `aria-label`):

1. **Properties** ("Propiedades"), always rendered: the `SelectionInspector` (single object, several objects or a group). When `useSelection().kind === "none"` it renders an empty state: a `PanelSection` titled "Ningún objeto seleccionado" (`inspector.noSelection` in `editor-panel.content.ts`) with no body and no bottom border (`className="border-b-0"`), so the rest of the column stays white. It scrolls vertically on its own (`overflow-y-auto`).
2. **Objects** ("Objetos"), always rendered: `SceneObjectsList`, a folder tree of categories, groups and objects with collapsible rows, drag and drop and a "Nueva categoría" button in the section header (see `docs/specs/objects-list.md`). Its section always fills the column (`min-h-0 flex-1`) and the list takes the remaining height and scrolls inside it (`flex-1 overflow-y-auto`), so the "Objetos" title stays in place.

With several objects selected (or a group), `ObjectsInspector` renders the "Propiedades" section as one block per object type that has a `MultipleInspector`, each receiving only that type's objects; a change applies to all of them through `editorCommands.updateObjectsProps` (one undo step, each object keeps its min corner in place). It passes `canEditSize` (`MultipleObjectsInspectorProps`), `true` for a multiple selection and `false` for a whole group. The box-like types (wood sheets, shapes, grooved boards, telescopic rails) then show their width and height inputs only when `canEditSize` is on and every object of that type has the same width, height and thickness (`haveSameSize` in `wood-sheet/wood-sheet.shared-props.ts`, next to `getSharedProp`, the "value when equal, `null` otherwise" helper the multiple inspectors share), `MLM-77`. The sizes are the objects' own (unrotated) width and height, as in the single inspector. Fields that were already shared (thickness, finish, rail width) show regardless, empty when the values differ.

Every `PanelSection` header row has `min-h-6` (24px, the layout height of the `SM` "Nueva categoría" button with `-my-1`), so a header with or without actions has the same height and the properties column's first title ("Ningún objeto seleccionado" or "Propiedades") lines up with "Objetos".

The properties column goes before the objects column, which stays at the right edge. Both columns are always present, so the panel is always 640px wide and the 3D view keeps its width when the selection appears or clears.

The keyboard and mouse reference is not in the panel: it's the toolbar's shortcuts button and modal.

## Bottom toolbar

`EditorBottomToolbar` (`role="toolbar"`, `h-10`, top border) is always rendered under the 3D view, inside the canvas `<section>`, so the 3D view is 40px shorter and nothing else moves. At its start it has the "Notas" button (see "Project notes" below) and, right after it, the "Lista de cortes" button (`TABLE` icon), which opens the cutlist modal (see `cutlist.md`); the page passes it the project name (`exportFileName`) to name the CSV. Right after it, the "Tableros" button (`BOARDS_LAYOUT` icon, `MLM-56`) opens the boards layout modal (see `boards-layout.md`). At its end it has a `DistanceInput`, mounted (and focused) while it's needed: "Distancia (mm)" while a Medir measurement is in progress (`useMeasurement() !== null`, see "Medir tool" in `editor-interactions.md`), or "Longitud (mm)" while a measuring tape being placed has its start (`usePlacement()?.start !== null`, see "Placement mode"). The two never show together (the modes are exclusive). Like the top bar, it's DOM only and talks to the editor through `~/features/editor-3d`.

### Project notes

`ProjectNotesButton` (`GHOST` `SM` button, `NOTES` icon + "Notas", `MLM-45`) opens a `Modal` titled "Notas del proyecto" (`w-[40rem]`, `max-h-[85dvh]`). It always opens in view mode:

- **View** (`ProjectNotesView`): the notes rendered as Markdown by `ProjectNotesMarkdown` (`MLM-51`) in a grey box that scrolls inside the popup, or "Este proyecto aún no tiene notas." when the notes are empty or only whitespace. Buttons "Cerrar" and "Editar".
- **Edit** (`ProjectNotesEditor`): a focused textarea with the raw Markdown as a local draft, a grey hint line under it ("Admite Markdown: …", `content.markdownHint`), and "Cancelar" and "Guardar". Only "Guardar" calls `editorCommands.setNotes(draft)` and goes back to view mode. "Cancelar" goes back to view mode, and Esc or a backdrop click closes the modal; both discard the draft.

Markdown rendering (`project-notes-markdown.tsx`):

- `react-markdown` with no plugins, so it's CommonMark only: headings, emphasis, lists, links, inline code and code blocks, blockquotes, horizontal rules. GFM (tables, task lists, strikethrough, bare-URL autolinks) isn't enabled; adding it means installing `remark-gfm` and passing it in `remarkPlugins`, plus styles for the new elements.
- CommonMark line breaks: a single newline joins the lines into one paragraph; a blank line starts a new one.
- Safe by default: it builds React elements (no `dangerouslySetInnerHTML`), raw HTML in the notes shows as escaped text, and unsafe URLs (`javascript:` etc.) get an empty `href` (the default `urlTransform`). Don't add `rehype-raw` without a sanitizer.
- Links go through `MarkdownLink` (the `components` map), a native `<a>` with `target="_blank"` and `rel="noopener noreferrer"`, so the editor stays open. The `Link` primitive is for Next.js pages, so it isn't used.
- Styling: there's no typography plugin, so the wrapper `Box` styles the elements with Tailwind descendant selectors (`[&_h1]:…`, `[&_ul]:…`) in its `classes.container`. Style a new element there.

The notes come from `useSceneNotes()`. They're part of the scene document but not of the undo history (see `scene-file.md` and "Project notes" in `project-sync.md`). The editor shortcuts ignore keys typed in the textarea, like in any dialog. The page's Ctrl/⌘ + S still works while editing and saves the project with the notes last saved in the modal, not the unsaved draft.

## Canvas sizing

The 3D view starts below the toolbar and ends above the bottom toolbar. Interactions compute pointer positions from `gl.domElement.getBoundingClientRect()`, and R3F resizes the canvas with its container, so the toolbar's height (including the error row appearing) and the window size need no special handling. The panel has a fixed width (it doesn't change with the selection), so selecting objects never resizes the canvas.

## Keyboard shortcuts and dialogs

`useEditorShortcuts` (`editor-3d/shortcuts/use-editor-shortcuts.ts`) listens on `window` and ignores events from form fields and from inside an open dialog (an element with `role="dialog"` or `"alertdialog"`, which Base UI's `Dialog`/`AlertDialog` popups have). So the Esc that closes a modal doesn't also clear the selection, and no shortcut acts on the scene behind a dialog.

## Extending

- A new scene action: add it to the matching group in `scene-actions.tsx` using `ToolbarButton`, with its label in `editor-toolbar.content.ts`.
- A page-specific control (needs session/projects): add a slot prop to `EditorToolbar` and fill it from `editor.page.tsx`, so the toolbar never depends on how projects or sessions work.
- A new object type gets its add button automatically once it's registered in `objects/registry.ts` (its `icon` and `label`).
