# mlm-13: Validate object props when parsing imported scenes and drafts

- **ID**: mlm-13
- **Type**: bug
- **Status**: todo
- **Created**: 2026-10-19
- **Source**: QA review of https://github.com/diegofrayo/melamina-3d/pull/3 (`docs/tasks/mlm-11-wood-sheet-textures.md`)
- **Size**: large
- **Ship**: branch + PR
- **Branch**: fix/mlm-13-validate-imported-object-props
- **Plan**: `docs/plans/mlm-13-validate-imported-object-props.md` (to be written when the task is refined)
- **Shipped**: (filled by developer: commit hash or PR URL)
- **Started**: (filled by developer: YYYY-MM-DD HH:MM)
- **Finished**: (filled by qa on PASS: YYYY-MM-DD HH:MM)
- **Duration**: (filled by qa on PASS, e.g. 1h 25m)

## Request

Out-of-scope finding from the QA review of mlm-11:

> Robustness — `src/features/editor-3d/objects/scene-file.ts:86` with `src/features/editor-3d/objects/wood-sheet/wood-sheet.texture.ts:487/523`: props are merged shallowly and not shape-validated. An imported file/draft with malformed `edges` (e.g. `"edges": {}` or missing `top`) crashes the sheet (`props.edges[face]` undefined) in render and inspector; bad `grainDirection` like `"foo"` silently renders horizontal and the select shows no value. Repro: export a scene, edit a wood sheet's props to `"edges": {}`, import. Pre-existing gap: no props are validated (e.g. `width: "abc"`). Possible fix: per-definition prop validation, or deep merge of nested defaults.

## Problem

The wood sheet `edges` and `grainDirection` props were added by mlm-11 and are on branch `feat/mlm-11-wood-sheet-textures` (PR #3), not yet on `main`. Start this task once mlm-11 is merged. QA's line numbers come from the PR diff; in the files they are:

- `parseObjects` in `src/features/editor-3d/objects/scene-file.ts:68-96` checks `id`, `name`, `type`, `position` and `rotation`, and that `props` is a record. It then builds the props with a shallow merge, `{ ...definition.createProps(), ...item["props"] }` (`:88`), and casts the result `as SceneObject` (`:93`). Every value in the imported `props` replaces the default without any check. The file header comment (`:11-12`) says missing props are filled by `createProps()`. That holds only for missing top-level keys, not for nested ones.
- `parseSceneDocument` is the entry point for every scene that comes from outside the app: imported files (`parseSceneFile`), local drafts (`data-client/clients/local-storage/routes/scene-drafts/data-mapper.ts`), cloud projects (`data-client/clients/next-api/routes/cloud-projects/endpoints/find-scene.ts`) and `use-scene-autosave.ts:49`.
- With `"edges": {}` or an `edges` object missing a key such as `top`, `props.edges[face]` is `undefined`. Accessing it crashes the sheet in `getFaceTextureTransform` (`wood-sheet.texture.ts:33`), in `getGrainAxis` (`:69`) and in the edge fields of the inspector (`wood-sheet.texture-fields.tsx:108`, `finish.grainDirection` at `:167`).
- With an unknown `grainDirection` (e.g. `"foo"`), `getGrainAxis` (`wood-sheet.texture.ts:67`) treats it as horizontal, and the select in `wood-sheet.textured-inspector.tsx:32` shows no value.
- This gap already existed before mlm-11 and affects every object type: a value of the wrong type, such as `"width": "abc"`, is also accepted.

**Repro**: export a scene that contains a wood sheet. In the JSON, set that sheet's `props.edges` to `{}`. Import the file. The sheet crashes when it renders, and selecting it crashes the inspector.

## Proposed approach

To be decided when the task is refined, in the plan. Candidates from QA:

- Per-definition prop validation: add an optional validator or normalizer to `ObjectDefinition` (`objects/object-definition.types.ts`). `parseObjects` calls it, and each type checks its own props: numbers are finite numbers, enums are one of their values, nested records such as `edges` are complete. Invalid values fall back to the defaults from `createProps()`. This also covers the pre-existing gap for every type.
- Deep merge of nested defaults in `parseObjects`: fixes missing nested keys such as `edges.top`. It doesn't fix values of the wrong type or unknown enum values.

## Acceptance criteria

- [ ] Importing a scene whose wood sheet has `"edges": {}`, or `edges` without `top`, doesn't crash. The sheet renders and the inspector opens, and the missing edges use the default finish (not textured, default grain direction).
- [ ] Importing a wood sheet with `"grainDirection": "foo"` (or an invalid edge `grainDirection`) loads it with the default direction, and the inspector select shows that value.
- [ ] Importing an object with a prop of the wrong type (e.g. `"width": "abc"`) doesn't produce a broken object (exact behavior per the open question below).
- [ ] The same malformed data in a local draft or a cloud project loads with the same result as an imported file.
- [ ] Valid scenes exported before and after mlm-11 still import with all their props unchanged.
- [ ] `pnpm build:ts`, `pnpm lint` and `pnpm build` pass.

## Open questions

- Should an object with an invalid prop keep the rest of its props and use the default only for the invalid one, or be dropped from the scene (as objects with an invalid `position` are today)? Should the user be told that something was fixed or dropped on import?

## QA review
