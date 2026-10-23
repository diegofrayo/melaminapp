# Project notes

Manual test cases for the project notes (`MLM-45`, Markdown rendering in `MLM-51`): the "Notas" button in the bottom toolbar, the notes modal (view mode rendered as Markdown, edit mode as a plain textarea), and how the notes are saved with the scene (local draft, cloud project, exported and imported files). Code: `src/features/editor-toolbar/components/project-notes-*.tsx`, `src/features/editor-3d/api/scene-commands.ts` (`setNotes`), `src/features/editor-3d/objects/scene-file.ts`. Specs: `docs/specs/editor-layout.md` ("Bottom toolbar"), `docs/specs/scene-file.md`, `docs/specs/project-sync.md`.

Unless a case says otherwise, the preconditions are: a 2048x1144 viewport, `/project/<uuid>` open.

## TC-project-notes-01: "Notas" button and empty state

- **Preconditions**: a new project with no notes (signed out, or signed in on `/project/new`).
- **Steps**:
  1. Look at the bottom bar under the 3D view.
  2. Click "Notas".
  3. Click "Cerrar".
  4. Start the "Medir" tool and click a point of the floor so the distance input appears in the bottom bar.
- **Expected**: Step 1: at the left end of the bottom bar there's a button with a notebook icon and the label "Notas". Step 2: a modal titled "Notas del proyecto" opens, with a grey box reading "Este proyecto aún no tiene notas." and the buttons "Cerrar" and "Editar" at the bottom right. Step 3: the modal closes. Step 4: "Notas" stays at the left end and "Distancia (mm)" shows at the right end.

## TC-project-notes-02: Edit and save the notes

- **Steps**:
  1. Open "Notas" and click "Editar".
  2. Type three lines (e.g. "Tablero blanco 15 mm", an empty line, "Revisar medidas del cajón"), then click "Guardar".
  3. Close the modal and open it again.
  4. Click "Editar", add enough lines to be taller than the window (paste ~80 lines), then click "Guardar".
  5. Click "Editar", delete everything except a few spaces and line breaks, then click "Guardar".
- **Expected**: Step 1: the grey box turns into a textarea that has the focus (empty, showing the placeholder "Escribe aquí las notas del proyecto…"), a small grey line under it reads "Admite Markdown: **negrita**, *cursiva*, # títulos, - listas, [enlace](url)", and the buttons become "Cancelar" and "Guardar". Step 2: the modal goes back to view mode and shows the text as two paragraphs (the empty line separates them). Step 3: the same notes, in view mode. Step 4: the popup fits the window and the notes scroll inside the grey box while the title and the buttons stay visible. Step 5: the empty state shows again.

## TC-project-notes-03: Discard an edit

- **Preconditions**: the project has notes ("Nota original").
- **Steps**:
  1. Open "Notas", click "Editar", change the text to "Cambio 1" and click "Cancelar".
  2. Click "Editar", change the text to "Cambio 2" and press Esc.
  3. Open "Notas" again.
  4. Click "Editar", change the text to "Cambio 3" and click the dark backdrop outside the popup. Open "Notas" again.
- **Expected**: Step 1: back in view mode with "Nota original". Step 2: the modal closes. Step 3: it opens in view mode with "Nota original". Step 4: the modal closes, and reopening shows "Nota original" in view mode.

## TC-project-notes-04: Typing in the notes doesn't trigger editor shortcuts

- **Preconditions**: a scene with two objects, one selected.
- **Steps**:
  1. Open "Notas", click "Editar" and type "b", "m", press Delete, Backspace, the arrow keys, Ctrl/⌘ + Z and Ctrl/⌘ + V (with a copied object JSON in the clipboard). Click "Guardar".
  2. Close the modal and press Ctrl/⌘ + Z.
- **Expected**: Step 1: the keys only edit the text. Nothing happens in the scene: the object stays selected and in place, box selection and moving mode stay off, nothing is undone or pasted. Step 2: undo affects the last scene change (if any), never the notes. Reopening "Notas" still shows the saved text.

## TC-project-notes-05: Notes survive a reload (local draft)

- **Steps**:
  1. Signed out: write notes ("Borrador anónimo"), save them, wait 1 second and reload the page.
  2. Signed in, on a project that isn't saved to the cloud yet: write notes, save them, wait 1 second and reload.
- **Expected**: After each reload, "Notas" shows the saved notes.

## TC-project-notes-06: Notes in a cloud project

- **Preconditions**: signed in, a saved cloud project with no unsaved changes.
- **Steps**:
  1. Open "Notas", write "Nota en la nube" and click "Guardar". Close the modal and look at the project status in the top toolbar.
  2. Click "Guardar" in the top toolbar (or press Ctrl/⌘ + S).
  3. Open the same project in another browser (or a private window, signed in as the same user).
  4. In the first browser, change the notes and save them, without saving the project. In the second browser, change only an object and save the project. Then reload the first browser.
- **Expected**: Step 1: the project shows unsaved changes (amber dot). Step 2: the project is saved and the amber dot goes away. Step 3: "Notas" shows "Nota en la nube". Step 4: the conflict modal opens, and its diff includes the `"notes"` line with each browser's text. Each choice keeps that version's notes.

## TC-project-notes-07: Undo and new scene

- **Steps**:
  1. Add a wood sheet, then write and save notes. Press Ctrl/⌘ + Z twice.
  2. Signed in: click the new-scene button in the top toolbar and confirm.
  3. Signed out: write notes, then click the new-scene button and confirm. Press Ctrl/⌘ + Z.
- **Expected**: Step 1: the wood sheet is removed and the notes stay unchanged. Step 2: a new project opens with empty notes. Step 3: the scene and the notes are cleared; undo brings the objects back but not the notes (notes aren't part of the undo history).

## TC-project-notes-08: Export, copy JSON and import

- **Preconditions**: the project has notes with several lines and a wood sheet.
- **Steps**:
  1. Export the scene and open the downloaded `.json` file in a text editor.
  2. Click copy JSON and paste the clipboard into a text editor.
  3. Open a new project and import the file from step 1.
  4. Press Ctrl/⌘ + Z.
  5. Import a scene file exported before this change (no `notes` field), or the file from step 1 with the `notes` line removed.
- **Expected**: Steps 1 and 2: the JSON has a `"notes"` field with the notes text (line breaks as `\n`). Step 3: the wood sheet appears and "Notas" shows the imported notes. Step 4: the wood sheet goes away and the notes stay. Step 5: the import works and "Notas" shows the empty state.

## TC-project-notes-09: Copying objects doesn't copy the notes

- **Preconditions**: two projects: A with notes "Notas de A", B with notes "Notas de B".
- **Steps**:
  1. In A, select an object and press Ctrl/⌘ + C.
  2. Open B, press Ctrl/⌘ + V and open "Notas".
- **Expected**: The object is pasted into B, and B's notes are still "Notas de B".

## TC-project-notes-10: Markdown rendering in view mode

- **Steps**:
  1. Open "Notas", click "Editar" and paste:

     ```
     # Mueble TV
     ## Materiales
     ### Herrajes
     Texto con **negrita**, *cursiva* y `código`.

     - Tablero blanco
       - 15 mm
     - Rieles

     1. Cortar
     2. Armar

     > Revisar con el carpintero

         línea de código 1
         línea de código 2

     ---
     Fin
     ```

  2. Click "Guardar".
  3. Click "Editar".
- **Expected**: Step 2: "Mueble TV" is the largest heading, "Materiales" a smaller one and "Herrajes" bold at body size; "negrita" is bold, "cursiva" italic and "código" in a monospace font on a grey background; a bulleted list with "15 mm" indented under "Tablero blanco"; a numbered list 1–2; the quote has a grey bar on its left and grey text; the two code lines are in a grey monospace block; a horizontal line sits above "Fin". No `#`, `**`, `-` or `>` characters are shown. Step 3: the textarea shows the raw text exactly as pasted.

## TC-project-notes-11: Line breaks and links

- **Steps**:
  1. Edit the notes to two lines with no empty line between them ("Primera línea" / "Segunda línea"), then a blank line, then `[Melamina](https://example.com)` and `[Malo](javascript:alert(1))`. Click "Guardar".
  2. Click "Melamina".
  3. Go back to the editor tab and click "Malo".
- **Expected**: Step 1: "Primera línea Segunda línea" show joined in one paragraph (CommonMark), the links in a separate paragraph, blue and underlined. Step 2: example.com opens in a new tab; the editor tab stays open with the modal unchanged. Step 3: no alert appears and no JavaScript runs (the link has an empty `href`, so at most a new tab opens with the same editor page).

## TC-project-notes-12: Raw HTML isn't rendered, long notes still scroll

- **Steps**:
  1. Edit the notes to `<b>no negrita</b>`, a blank line, `<script>alert(1)</script>`, a blank line, and `<img src=x onerror=alert(1)>`. Click "Guardar".
  2. Edit the notes to ~80 Markdown list items (`- item 1` … `- item 80`) plus a line with a very long URL with no spaces, then click "Guardar".
- **Expected**: Step 1: the three lines show as text, tags included; nothing is bold, no image loads and no alert appears. Step 2: the popup fits the window, the list scrolls inside the grey box, the title and buttons stay visible, and the long URL wraps instead of making the box scroll sideways.
