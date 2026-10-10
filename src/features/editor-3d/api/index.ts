// Public API of the editor. Code outside the editor (and the editor UI itself) reads and changes
// the scene only through these commands, queries and hooks, never through the stores directly.

import { objectCommands } from "./object-commands";
import { sceneCommands } from "./scene-commands";

export const editorCommands = { ...objectCommands, ...sceneCommands };

export { editorQueries } from "./queries";
export * from "./hooks";
