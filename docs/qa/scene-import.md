# Scene import

Manual test cases for loading scenes with malformed object props (task `MLM-13`): each invalid or missing prop falls back to its type's default, the rest of the object is kept, and nothing is shown to the user. Files, pasted JSON, local drafts and cloud projects load the same way. Code: `src/features/editor-3d/objects/scene-file.ts`, `objects/parse-props.ts`, `objects/wood-sheet/wood-sheet.parse-props.ts` and the `parseProps` of each `*.definition.ts`. Spec: `docs/specs/scene-file.md`.

Unless a case says otherwise, the preconditions are: 2048x1144 viewport, signed out, a new project with one object of each type (a wood sheet A, a telescopic rail, a shape, a text, a measuring tape) and one guide line made with the "Medir" tool, exported with "Exportar escena (.json)". Each case edits that file in a text editor and imports it with "Importar escena (.json)". Defaults: wood sheet 60 × 40 × 1.5 cm, vertical grain, plain edges ("A lo largo"); text 60 × 10 cm, font 300; tape 50 cm, labels every 100%.

## TC-scene-import-01: Wood sheet with empty or incomplete edges
- **Steps**:
  1. In the file, texture A's `top` edge (`"isTextured": true`, `"grainDirection": "crosswise"`) and set its `edges` to `{}`. Import it.
  2. Select A and open its edge fields in the inspector.
  3. Set A's `edges` to only `{ "left": { "isTextured": true, "grainDirection": "crosswise" } }`. Import it and select A.
- **Expected**: 1: the scene loads without errors and A renders with plain edges. 2: the inspector opens; the four edges are untextured with "A lo largo". 3: only the left edge is textured with "A lo ancho"; top, bottom and right use the default finish.
- **Automation notes**: `woodSheetDefinition.parseProps({ edges: {} })` returns four default edges; with only `left` it keeps `left` and defaults the rest.

## TC-scene-import-02: Invalid grain directions and edge values
- **Steps**:
  1. Set A's `"grainDirection": "foo"`, its `right` edge to `{ "isTextured": "yes", "grainDirection": "diagonal" }` and its `bottom` edge to `"abc"`. Import it and select A.
- **Expected**: A loads with vertical grain and the face direction select shows "Vertical"; the right and bottom edges are untextured with "A lo largo"; the other edges keep their values from the file.
- **Automation notes**: assert `grainDirection === "vertical"` and `edges.right` / `edges.bottom` equal the default finish.

## TC-scene-import-03: Wrong types and out-of-range numbers
- **Steps**:
  1. Set A's `"width": "abc"` and `"height": 0`, the rail's `"thickness": -5`, the shape's `"color": 12`, the text's `"fontSize": null` and the tape's `"labelsInterval": 15` and `"length": "1e3"`. Import it.
  2. Select each object and look at the inspector.
- **Expected**: everything loads; each bad value is replaced by its default (A 60 × 40 cm, the rail's default thickness, the shape's first finish color, the text's font 300, the tape 50 cm with labels every 100%) and every other prop of those objects keeps its value from the file (e.g. A's thickness and color). Nothing shows an error.
- **Automation notes**: `parseSceneDocument` with those props; assert the defaulted values and that the other props are unchanged.

## TC-scene-import-04: Guide lines with an invalid axis are dropped
- **Steps**:
  1. Set the guide's `props.axis` to `"z"`. Import it.
- **Expected**: the guide is not in the scene or the objects list; every other object loads.
- **Automation notes**: `guideLineDefinition.parseProps({ axis: "z" }) === null`.

## TC-scene-import-05: Unknown props are left out
- **Steps**:
  1. Add `"foo": 1` to A's `props`. Import it, then export the scene again.
- **Expected**: A loads unchanged; the new export has no `foo` in A's props.

## TC-scene-import-06: Same result from paste, local draft and cloud project
- **Steps**:
  1. Copy the malformed JSON of TC-scene-import-03 to the clipboard and paste it into the 3D view (Ctrl/⌘+V).
  2. In DevTools → Application → Local Storage, put the same malformed props in the draft of the current project and reload the page.
  3. Signed in, open a cloud project whose scene JSON in the `dfrz-private` bucket has the same malformed props.
- **Expected**: in all three, the objects load with the same defaults as in TC-scene-import-03 and nothing crashes.
- **Automation notes**: the draft mapper and `find-scene` both call `parseSceneDocument`; unit-test them with the same payload.

## TC-scene-import-07: Valid scenes are unchanged (regression)
- **Steps**:
  1. Import the untouched exported file.
  2. Import a scene exported before the wood grain textures existed (no `grainDirection`/`edges`).
  3. Change several props in the inspector (sizes, colors, grain, edges, font size, tape labels), export, reload the page and import that file.
- **Expected**: 1 and 3: every object comes back with exactly the props it was exported with. 2: the wood sheets load with vertical grain and plain edges, other props unchanged.
- **Automation notes**: `parseSceneFile(serializeSceneFile(document))` deep-equals `document` for valid scenes.
