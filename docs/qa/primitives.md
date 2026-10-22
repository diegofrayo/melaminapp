# Primitives

Manual test cases for the shared UI primitives in `src/components/primitive/` (copied from the `@diegofrayo-pkg` repo; changes made here must be ported there).

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, `/project/<uuid>` open.

## TC-primitives-01: TextInput keeps working after adding autoFocus, inputMode and onKeyDown (MLM-36)
The new props are optional and no caller uses them yet, so every existing `TextInput` must look and behave as before.
- **Preconditions**: signed out for step 1, signed in for steps 2-4.
- **Steps**:
  1. Open the sign-in modal and type an email.
  2. Open the new project dialog in the toolbar's project controls and type a name.
  3. In the "Objetos" column, create a category and type its name.
  4. On `/`, rename a project.
- **Expected**: each input looks as before (label above, full width, 32 px high, blue focus ring), accepts the typed text and submits as before. None of them is focused on its own unless it was before.
- **Automation notes**: render `TextInput` with `autoFocus` and assert it's `document.activeElement`; fire `keyDown` Enter/Escape and assert `onKeyDown` got both; with `inputMode="decimal"` assert the attribute is on the `<input>`.
