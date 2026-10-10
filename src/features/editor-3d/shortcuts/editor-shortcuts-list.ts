import { getIntlayer } from "intlayer";

// Human readable list of the editor controls, to display them in the UI.
// NOTE: Keep it in sync with `use-editor-shortcuts.ts` and the interactions.
//       The texts live in `editor-shortcuts-list.content.ts`.
export const EDITOR_SHORTCUTS_LIST = getIntlayer("editor-shortcuts-list").sections;
