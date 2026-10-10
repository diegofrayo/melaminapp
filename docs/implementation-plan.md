# Melamina 3D — Implementation Plan

A web-based 3D editor for designing melamine furniture. It is meant as a simpler alternative to SketchUp for personal projects: moving, resizing and bringing boards together to build furniture should be easy.

## Tech stack

- React / Next.js
- Tailwind CSS
- pnpm
- Base UI for primitive components
- 3D: Three.js + React Three Fiber + drei
- State: Zustand (+ zundo for undo/redo)

## 1. Is React a good fit for 3D?

Yes. Use **React Three Fiber (R3F)** with **@react-three/drei**:

- **Three.js** is the standard WebGL library. It does the actual 3D rendering.
- **R3F** lets you write a Three.js scene as React components (`<mesh>`, `<boxGeometry>`, etc.). The 3D view and the controls panel then share the same state and the same React mental model. You don't need to know low-level WebGL.
- **drei** adds ready-made helpers: orbit camera, grid, view cube, HTML labels in 3D, and others.

Babylon.js and raw Three.js are the alternatives. Both are imperative and would split the app into a "React world" and an "engine world." For an editor whose layout, controls and routing are React, R3F is the right choice.

**State:** **Zustand**, made by the same team as R3F. It can update objects many times per second during a drag without re-rendering the whole UI. **zundo** adds undo/redo on top of it.

## 2. A simplification that makes it easier than SketchUp

Melamine furniture is made of **rectangular boards**, almost always rotated in 90° steps. So the editor doesn't need free-form modeling. Every object is a box with `width × height × thickness`, a position, and a rotation that snaps to 90°. That makes three things simple and reliable:

- **Snapping**: boards attach face to face like magnets when brought close. This is what "bringing elements together to build furniture" needs.
- **Collision and alignment guides**: these work with simple axis-aligned box math.
- **Cut list** (later): a list of each board's dimensions, ready to send to a cutting shop.

## 3. Architecture (composable and pluggable)

```
src/
  app/                      → Next.js routes (page.tsx = the two-column layout)
  features/
    editor-3d/
      core/                 → pure TypeScript, no React or Three: types, box math,
                              snapping, unit conversion (easy to unit test)
      store/                → Zustand: scene document, selection, history (undo/redo)
      objects/              → OBJECT REGISTRY (the plugin point)
        registry.ts
        wood-sheet/         → one folder per object type, self-contained:
          wood-sheet.definition.ts  defaults, size, icon
          wood-sheet.tsx            how it renders in 3D
          wood-sheet.inspector.tsx  its fields in the controls panel (phase 2)
      interactions/         → direct manipulation in the 3D view, one folder per interaction
        use-drag-interaction.ts  generic drag: pointer tracking, camera ray, disables orbit
        move/  resize/           → each interaction owns its pointer handling
      scene/                → Canvas, lights, grid, camera, view cube
      api.ts                → public commands: addObject, updateObject, select,
                              duplicate, remove… (UI only talks through this)
    editor-panel/           → DOM UI (Base UI): object library, inspector, toolbar
  components/primitive/     → Base UI primitives styled with Tailwind
```

Core ideas:

- **The scene is plain data**, for example `{ id, type: "wood-sheet", size: {w, h, t}, position, rotation, color }` in **millimeters**. The 3D view only reads this data and draws it. Saving, loading, undo and the cut list then come almost for free.
- **Adding a new preset** (shelf, drawer, door) means adding one folder under `objects/` and registering it. No other code changes.
- **Adding a new interaction** means adding one folder under `interactions/`, built on the generic drag hook.
- The controls panel never touches Three.js. It calls `api.ts`, so the two columns stay decoupled.
- Next.js: the 3D canvas is a client-only component (`"use client"` plus dynamic import with `ssr: false`).

## 4. Interactions (kept simple)

- **Select**: click a board. Esc deselects.
- **Move**: drag a board and it slides on the floor plane. Holding Shift moves it vertically. Orbiting the camera turns off automatically while dragging.
- **Resize**: drag the handles on each face, like SketchUp's push/pull. The board grows in that direction only.
- **Rotate**: buttons for 90° steps around each axis.
- **Snapping**: a grid (for example 10 mm), plus face-to-face magnet and edge alignment between boards.
- **Measurements**: live dimension labels while dragging or resizing.
- **Exact values**: numbers can always be typed in the inspector. Dragging is for speed, typing is for precision.

## 5. Phases

0. **Setup**: run `/project-setup` (React type), then add R3F, drei, three, zustand, zundo and Base UI.
1. **Layout and scene**: two-column page, canvas with grid, orbit camera, view cube, an "Add wood sheet" button, click to select.
2. **Inspector**: edit dimensions, position, rotation and color; duplicate and delete.
3. **Direct manipulation**: drag to move and resize handles.
4. **Snapping and measurement labels**.
5. **Polish**: undo/redo, keyboard shortcuts, autosave to localStorage, JSON export/import.
6. **Later**: cut list, ~~grouping boards into a piece of furniture~~ (done), more presets.

## Initial preset: wood sheet

The editor starts with a single object type, the wood sheet. Defaults: 600 × 400 mm, 18 mm thick (standard melamine), white.

## Known issues

### Intermittent `removeChild` error when the selection changes

- **Symptom**: the browser console sometimes shows `NotFoundError: Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.` It's thrown by React DOM while committing an update. The editor keeps working afterwards.
- **How to reproduce**: it's intermittent. It showed up once in a normal flow (group boards, duplicate, undo, ungroup, reload), and reliably in a stress test that rapidly changes the selection (select board 1 / board 2, Esc, Ctrl/⌘ + A, Ctrl/⌘ + G, Ctrl/⌘ + Shift + G, undo) and then reloads the page several times.
- **Suspected cause (not confirmed)**: the dimension labels (`SelectionDimensions` in `src/features/editor-3d/scene/selection-dimensions.tsx`) use drei's `<Html>`, which mounts its DOM nodes outside React's tree (next to the canvas) and removes them on unmount. Mounting/unmounting them quickly as the selection changes may race with React removing the same nodes.
- **Ideas to fix it**:
  - Keep the labels always mounted and hide them instead of unmounting them when nothing is selected.
  - Give `<Html>` an explicit `portal` container managed by React.
  - Replace `<Html>` with labels rendered in the 3D scene (e.g. drei `<Text>`/`<Billboard>`), which don't touch the DOM.
