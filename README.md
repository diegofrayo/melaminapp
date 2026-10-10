# melamina-3d

## 🪵 About

A simple web-based 3D editor for designing melamine furniture. It's meant as an easier alternative to SketchUp for personal projects: add wood sheets, then move, resize and snap them together to build a piece of furniture, all in the browser.

What you can do:

- Add wood sheets and edit their size, position, rotation (in 90° steps) and finish.
- Add measuring tapes: lines with their length written next to them, used as guides to measure and to snap boards to.
- Select several objects at once by drawing a rectangle on the 3D view (selection mode, `B` key).
- Reorder the objects list by dragging its items (it doesn't change anything in the 3D view).
- Drag boards to move them and drag handles to resize them, with magnetic snapping between boards and a 10 mm grid.
- Group boards into pieces of furniture, then move, rotate, duplicate or hide them as one.
- Undo/redo, copy/paste and keyboard shortcuts.
- Save projects in the browser, and export/import scenes as JSON files.

See [docs/implementation-plan.md](docs/implementation-plan.md) for the architecture and the roadmap.

## 🧰 Tech stack

- **Framework**: [Next.js](https://nextjs.org) 16 + [React](https://react.dev) 19
- **3D**: [Three.js](https://threejs.org) with [React Three Fiber](https://r3f.docs.pmnd.rs) and [drei](https://drei.docs.pmnd.rs)
- **State**: [Zustand](https://zustand.docs.pmnd.rs)
- **UI**: [Tailwind CSS](https://tailwindcss.com) 4 and [Base UI](https://base-ui.com) primitives
- **i18n**: [Intlayer](https://intlayer.org) (Spanish only for now, no locale prefix in the URLs). Texts live in `*.content.ts` files next to the code that uses them
- **Language**: TypeScript (strict mode)
- **Storage**: browser local storage, behind a swappable data client (`src/features/data-client`)
- **Tooling**: pnpm, ESLint, Prettier, Husky + lint-staged

## 🚀 Setup

**Requirements:** Node.js (developed with v22) and pnpm.

1. Install the dependencies:

   ```sh
   pnpm install
   ```

2. Start the development server:

   ```sh
   pnpm dev
   ```

   This runs Next.js through [portless](https://www.npmjs.com/package/portless), which serves the app at `melamina-3d.local`. If you don't use portless, run `pnpm exec next dev` instead and open http://localhost:3000.

3. Optional: install the Git hooks, so every commit is type-checked, linted, formatted and built first:

   ```sh
   pnpm husky:install
   ```

### Useful scripts

| Script          | What it does                         |
| --------------- | ------------------------------------ |
| `pnpm dev`      | Start the development server         |
| `pnpm build`    | Create a production build            |
| `pnpm start`    | Serve the production build           |
| `pnpm build:ts` | Type-check the project               |
| `pnpm lint`     | Lint the code with ESLint            |
| `pnpm format`   | Format the source files with Prettier |
