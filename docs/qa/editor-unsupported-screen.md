# Editor unsupported screen

Manual test cases for the message shown instead of the editor below 1024px (`MLM-68`). Code: `src/features/pages/editor/editor.page.tsx`, `src/features/pages/editor/components/editor-unsupported-screen.tsx`, `src/features/pages/editor/hooks/use-is-editor-supported.ts`. Spec: "Narrow windows" in `docs/specs/editor-layout.md`.

Unless a case says otherwise, the preconditions are: a phone, or a window 440px wide.

## TC-editor-unsupported-01: Signed out
- **Preconditions**: signed out.
- **Steps**:
  1. Open `/`.
- **Expected**: it redirects to `/project/<uuid>` and only shows, centered, "El editor no está disponible en móviles", "Ábrelo desde un computador para editar tus proyectos. Inicia sesión para ver tu lista de proyectos." and "Iniciar sesión". No toolbar, panel or 3D view, and no horizontal scroll.

## TC-editor-unsupported-02: Sign in from a phone
- **Preconditions**: signed out, on the message.
- **Steps**:
  1. Tap "Iniciar sesión".
  2. Send the link to your email and open it in the same browser.
  3. Tap "Ver mis proyectos".
- **Expected**: Step 1: the magic link modal opens and fits the screen. Step 2: you're back on the message, signed in, without the "Inicia sesión…" sentence, with "Ver mis proyectos" and the sign out icon. Step 3: the projects list opens.

## TC-editor-unsupported-03: Sign out
- **Preconditions**: signed in, on `/project/<id>`.
- **Steps**:
  1. Tap the sign out icon.
- **Expected**: the screen changes to the signed-out version: the "Inicia sesión…" sentence and "Iniciar sesión" appear, and "Ver mis proyectos" goes away.

## TC-editor-unsupported-04: A phone doesn't change the project
- **Preconditions**: signed in, a cloud project with a known scene.
- **Steps**:
  1. On the phone, open `/project/<id>` of that project.
  2. Wait 10 seconds and go back.
  3. Open the same project on a desktop browser.
- **Expected**: Step 3: the scene is unchanged, with no conflict modal caused by the phone.

## TC-editor-unsupported-05: Resizing a desktop window
- **Preconditions**: a 2048x1144 window, signed in, a cloud project open.
- **Steps**:
  1. Move an object and press Ctrl/⌘ + S.
  2. Narrow the window below 1024px.
  3. Widen it to 1024px or more.
- **Expected**: Step 2: the message replaces the editor. Step 3: the editor is back with the moved object and its undo history, with no conflict modal.

## TC-editor-unsupported-06: Opening in a narrow window, then widening
- **Preconditions**: a desktop window narrower than 1024px.
- **Steps**:
  1. Open `/project/<id>`.
  2. Widen the window to 1024px or more.
- **Expected**: Step 1: the message. Step 2: the editor opens with the project's scene.

## TC-editor-unsupported-07: Regression: desktop, viewer and projects list
- **Preconditions**: a 2048x1144 window.
- **Steps**:
  1. Reload `/project/<id>`.
  2. At 440px wide, open `/viewer/<id>` and, signed in, `/`.
- **Expected**: Step 1: the editor works as before, and the message never flashes. Step 2: both work as before, without the message.

## TC-editor-unsupported-08: Link to the viewer
- **Preconditions**: signed in.
- **Steps**:
  1. Open `/project/<id>` of a project saved to the cloud.
  2. Tap "Ver la escena".
  3. Open `/project/<new uuid>`, a project that isn't saved.
  4. Sign out and open the project of step 1 again.
- **Expected**: Step 1: "Ver la escena" shows next to "Ver mis proyectos". Step 2: `/viewer/<id>` opens in a new tab with the scene. Steps 3 and 4: there's no "Ver la escena" link.

## TC-editor-unsupported-09: Keyboard shortcuts are off while the message is shown
- **Preconditions**: a 2048x1144 window, signed in, a cloud project open.
- **Steps**:
  1. Select an object.
  2. Narrow the window below 1024px and click the message.
  3. Press Delete, the arrow keys, Ctrl/⌘ + Z, Ctrl/⌘ + V and Ctrl/⌘ + S.
  4. Widen the window to 1024px or more.
  5. Press an arrow key.
- **Expected**: Step 3: nothing happens to the scene, and Ctrl/⌘ + S shows the browser's own save dialog. Step 4: the object is unchanged and still selected. Step 5: the object moves, so the shortcuts are back.
