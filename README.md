# melaminapp

## 🪵 About

A simple web-based 3D editor for designing melamine furniture. It's meant as an easier alternative to SketchUp for personal projects: add wood sheets, then move, resize and snap them together to build a piece of furniture, all in the browser.

What you can do:

- Add objects to the scene, from the panel or by right-clicking the 3D view to insert them at that point:
  - **Wood sheets**: edit their size, position, rotation (in 90° steps) and finish.
  - **Telescopic rails**: drawer slides, resizable along their length.
  - **Shapes**: generic boxes with a free size on every axis.
  - **Measuring tapes**: lines with their length written next to them, used as guides to measure and to snap boards to.
  - **Texts**: labels that show their name in the scene, with a custom font size and color.
- Drag objects to move them and drag handles to resize them, with magnetic snapping between objects and a 10 mm grid. Sizes and positions are shown in centimeters.
- Select several objects at once by drawing a rectangle on the 3D view (selection mode, `B` key), and change the finish or thickness of several sheets at once.
- Group boards into pieces of furniture, then move, rotate, duplicate or hide them as one.
- Rename any object by double clicking it in the 3D view, and reorder the objects list by dragging its items (it doesn't change anything in the 3D view).
- Undo/redo, keyboard shortcuts, zoom buttons and copy/paste, also between projects through the system clipboard.
- Sign in with a magic link to keep your projects in the cloud: list, rename and archive them from the home page, and open each one at its own URL. Signed-in projects are autosaved every 5 minutes while there are unsaved changes.
- Without signing in, the scene is saved as a draft in the browser.
- Export/import scenes as JSON files, or copy the scene JSON to the clipboard.

See [docs/specs/initial-implementation.md](docs/specs/initial-implementation.md) for the original architecture and roadmap.

## 🧰 Tech stack

- **Framework**: [Next.js](https://nextjs.org) 16 + [React](https://react.dev) 19
- **3D**: [Three.js](https://threejs.org) with [React Three Fiber](https://r3f.docs.pmnd.rs) and [drei](https://drei.docs.pmnd.rs)
- **State**: [Zustand](https://zustand.docs.pmnd.rs)
- **UI**: [Tailwind CSS](https://tailwindcss.com) 4 and [Base UI](https://base-ui.com) primitives
- **i18n**: [Intlayer](https://intlayer.org) (Spanish only for now, no locale prefix in the URLs). Texts live in `*.content.ts` files next to the code that uses them
- **Language**: TypeScript (strict mode)
- **Backend**: [Supabase](https://supabase.com) for auth (magic links), the projects table and the scene files (Storage), accessed through the app's Next.js API routes
- **Storage**: local drafts in the browser, behind a swappable data client (`src/features/data-client`)
- **Tooling**: pnpm, ESLint, Prettier, Husky + lint-staged, knip

## 🚀 Setup

**Requirements:** Node.js (developed with v22), pnpm and a Supabase project.

1. Install the dependencies:

   ```sh
   pnpm install
   ```

2. Create a `.env.local` file in the root of the project (Git ignores it) with these variables:

   ```sh
   BACKEND_URL=<backend-url>
   SUPABASE_URL=https://<project-id>.supabase.co
   SUPABASE_PUBLISHABLE_KEY=<publishable-key>
   WEBSITE_URL=<website-url>
   ADMIN_EMAIL=<admin-email>
   ```

   | Variable                   | Required | Description                                                                                |
   | -------------------------- | -------- | ------------------------------------------------------------------------------------------ |
   | `BACKEND_URL`              | Yes      | URL of the `backend` API, without a trailing slash                                         |
   | `SUPABASE_URL`             | Yes      | URL of the Supabase project                                                                |
   | `SUPABASE_PUBLISHABLE_KEY` | Yes      | Publishable (anon) key of the Supabase project                                             |
   | `WEBSITE_URL`              | Yes      | Public URL of the app, used in the magic link redirects                                    |
   | `ADMIN_EMAIL`              | No       | Email of the only user who can manage the templates (`/templates`). Without it, nobody can |

   They are validated in `src/constants/index.ts`. If a required one is missing or invalid, `pnpm build` fails, and so does the pre-commit hook.

3. Set up the `backend` project, which serves the cloud projects, and Supabase:
   - Run the migrations in the `supabase/migrations` folder of the `backend` repo. They create the `melaminapp` schema with the `projects` table and its row level security policies.
   - Expose the `melaminapp` schema in the Data API settings.
   - Create a private storage bucket called `dfrz-private`. Each project's scene is saved there at `melaminapp/projects/<user_id>/<project-name>-<project-id>.json`.

4. Start the development server:

   ```sh
   pnpm dev
   ```

   This runs Next.js through [portless](https://www.npmjs.com/package/portless), which serves the app at `melaminapp.local`. If you don't use portless, run `pnpm exec next dev` instead and open http://localhost:3000.

5. Optional: install the Git hooks, so every commit is type-checked, linted, formatted and built first:

   ```sh
   pnpm husky:install
   ```

### Useful scripts

| Script                         | What it does                          |
| ------------------------------ | ------------------------------------- |
| `pnpm dev`                     | Start the development server          |
| `pnpm build`                   | Create a production build             |
| `pnpm start`                   | Serve the production build            |
| `pnpm build:ts`                | Build the Intlayer types, type-check  |
| `pnpm lint`                    | Lint the code with ESLint             |
| `pnpm format`                  | Format the source files with Prettier |
| `pnpm script:detect-dead-code` | Find unused files and exports (knip)  |
| `pnpm script:code-stats`       | Count lines of code (tokei)           |
