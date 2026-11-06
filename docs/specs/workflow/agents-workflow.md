# Agents workflow

How a request moves from the user to shipped code in this repo. The setup is one agent, `developer` (`.claude/agents/developer.md`, the main-session agent set in `.claude/settings.json`), plus the Agents section of `CLAUDE.md` and this file, which are the source of truth. If one changes, update the others.

The previous setup (a read-only coordinator routing work to `project-manager`, `developer` and `qa` subagents, with plan documents and QA review rounds) is kept for reference in `docs/specs/workflow/legacy-workflow/`. It no longer applies.

- **One agent**: `developer` talks to the user, records each task as a Linear issue, implements it, writes the docs (`docs/specs/` for how the app works, `docs/qa/` for manual test cases) and ships it.
- **Tasks live in Linear**: every task is an issue in team `MLM`, project "Melaminapp" (see "Linear" below). There are no task or plan files in the repo. `docs/specs/initial-implementation.md` is the original design rationale and roadmap, a historical record that isn't rewritten to match the current code.
- **Approval gate**: no code is written until the user has reviewed the issue in Linear and replied with an approval message.
- **No plan documents**: large tasks get a subtasks checklist in the issue description, ticked off as the work goes. No Linear sub-issues.
- **Testing**: the agent runs `pnpm build:ts`, `pnpm lint` and `pnpm build`, but never tests in a browser. It writes how to test each task manually in `docs/qa/` and in an issue comment; the user tests by hand.
- **Done is the user's call**: the agent moves an issue to In Progress when it starts coding; the user moves it to Done after testing it.
- **Branches** are `<type>/mlm-<n>-<task-name-in-kebab-case>`, all lowercase, with the issue number from the identifier, e.g. `feat/mlm-9-group-ungroup-in-context-menu` for `MLM-9`. The type prefix is `feat`, `fix` or `refactor` (`fix` for an improvement).
- **PR titles** are `[MLM-<n>] <issue title>`, with no period, e.g. `[MLM-9] Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu`. PRs are never merged by the agent.
- **Old names stay**: closed PRs and merged branches keep the names they were created with (e.g. `feat/mlm-09-…`, `[mlm-09] …`) and are never renamed.
- **Commits** go only through the `ship-changes` skill. **Markdown-only commits** (every staged file is `.md`: docs, agent setup) use `git commit --no-verify`, skipping the pre-commit hook; if any non-`.md` file is staged, the hooks run as usual.
- **Agent setup changes** (`.claude/agents/developer.md`, the Agents section of `CLAUDE.md`, this file) need no issue; the agent commits them on `main` when the user asks.
- **Viewports**: nothing below 1024x768, the smallest supported viewport, gets layout work, test cases or issues (see "Supported viewports" in `docs/specs/editor-layout.md`).

## The flow

```mermaid
flowchart TD
    R([User request]) --> K{What kind?}
    K -->|Question| A[Answer from the code]
    K -->|Agent setup change| AS[Edit the setup files; no issue<br/>commit on main when the user asks]
    K -->|Implementation, docs| Q[Read the code, find root cause for bugs<br/>search MLM for a matching issue]

    Q --> Q2{Open questions?}
    Q2 -->|yes| Q3[Ask the user] --> Q4[User answers] --> I
    Q2 -->|no| I[Create the issue, or update the matching one<br/>state Todo; show its link]
    I --> AP([User reviews it in Linear])
    AP -->|changes| I
    AP -->|approval message| IP[In Progress + Started<br/>code, checks, docs/specs, docs/qa]

    IP --> SH{"ship:main?"}
    SH -->|yes| SM[ship-changes: commit on main]
    SH -->|no| SB[ship-changes: branch + PR]
    SM & SB --> LI[Finished + Duration, link the commit/PR,<br/>test steps comment; report to the user]

    LI --> UT([User tests])
    UT -->|bugs| BG[Add them to Bugs found in testing<br/>fix on the same branch/PR or a new main commit] --> IP2[Fix round: code, checks, docs] --> SH
    UT -->|approved| DN([User moves the issue to Done])
```

Unrelated problems the agent notices along the way become backlog issues (state Todo, **Source** pointing to the current issue, plus a related relation to it), mentioned to the user and left alone until the user asks for them.

## Task metadata

- **Source**: where the request came from: `user request`, or, for a backlog issue created from a problem noticed while working on another issue, `noticed while working on MLM-<n>` (plus a related relation to that issue).
- **Started**: the local time (`date "+%Y-%m-%d %H:%M"`) when the agent first starts coding, right after the approval. Set once, never changed.
- **Finished**: the local time when the agent finishes coding a round, i.e. right after shipping it. Updated at the end of every bug-fix round, so it always holds the end of the latest round.
- **Duration**: coding time only, not the time the issue waits for the user's review or testing. It's the sum of the coding rounds: the first round runs from **Started** to its finish, and each bug-fix round from when the agent starts fixing to when it ships the fix. The agent writes each round's start and end in that round's issue comment (the one linking the commit/PR), and rewrites **Duration** with the new total after every round. Format: `<d>d <h>h <m>m` without zero leading units (e.g. `45m`, `2h 10m`, `1d 3h 5m`).

## Linear

- **Target**: team `MLM` (dedicated to melaminapp; https://linear.app/diegofrayo/team/MLM/overview), project "Melaminapp" (https://linear.app/diegofrayo/project/melaminapp-a932827d2492/overview). Every issue belongs to that project. Moving an issue between teams can drop its project, so after creating or moving an issue, check that it's in "Melaminapp" and set it if it isn't.
- **Tool**: the `linearis` skill (`.claude/skills/linearis/SKILL.md`), which runs the `linearis` CLI through Bash. Run `linearis <domain> usage` before acting; don't guess flags.
- **IDs**: the task ID **is** the Linear issue identifier, `MLM-<n>`, assigned by Linear when the issue is created (no manual numbering).
- **Titles**: the issue title is just the task title, with no ID prefix, e.g. `Scene axes: fix flicker when zoomed out and fade out the line ends`.
- **Editing**: before changing a description (a metadata field, a checkbox, the bugs list), read it and write it back with only that change.

### Issue format

| Task data                                                                                     | Linear                                                                                                                |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| ID + title                                                                                    | Issue `MLM-<n>` titled `<Title>`, in team `MLM`, project "Melaminapp"                                                 |
| Status                                                                                        | Workflow state (see the mapping below)                                                                                |
| Type, Size, Ship                                                                              | Labels (see the mapping below)                                                                                        |
| **Source**, **Branch**, **Started**, **Finished**, **Duration**                               | Metadata block at the top of the description                                                                          |
| Request, Problem, Proposed approach, Acceptance criteria, Subtasks, Decisions, Open questions | Description, below the metadata block                                                                                 |
| Bugs the user found while testing                                                             | **Bugs found in testing** section of the description, one checkbox per bug                                            |
| Shipped commit/PR, each round's start and end time                                            | Issue comments (the PR can also be an attachment)                                                                     |
| How to test it manually                                                                       | An issue comment headed `### How to test`, plus test cases in `docs/qa/`                                              |
| Backlog issue for an unrelated problem                                                        | State Todo, **Source** `MLM-<n>` of the issue being worked on, plus a related relation to it (`--relates-to <issue>`) |
| Duplicate of another task                                                                     | State Duplicate plus a duplicate-of relation to the original (`--duplicate-of <original>`)                            |

Description template:

```markdown
- **Source**: user request | noticed while working on MLM-<n>
- **Branch**: feat/mlm-<n>-<slug> | fix/mlm-<n>-<slug> | refactor/mlm-<n>-<slug> (only when shipped on a branch + PR)
- **Started**: (YYYY-MM-DD HH:MM, when coding starts)
- **Finished**: (YYYY-MM-DD HH:MM, end of the latest coding round)
- **Duration**: (total coding time, e.g. 1h 25m)

## Request

The user's request, verbatim. For a backlog issue, what the agent noticed (the origin issue goes in **Source**).

## Problem

What's missing or broken and why, with file:line references. Repro steps for bugs.

## Proposed approach

The recommended solution, and the alternatives rejected, one line each.

## Acceptance criteria

- [ ] Observable result the user can check in the editor

## Subtasks

(large tasks only)

- [ ] T1: <short title>: files and what changes

## Decisions

(the user's answers to the questions; omit when none)

## Open questions

(empty when none)

## Bugs found in testing

(added when the user reports the first bug)

- [ ] <bug as the user reported it>: <cause, once known> (fixed in <commit hash>)
```

The issue is created with the Branch (once the identifier is known) and the three time fields empty, with their placeholders. **Size** is `small` when it's a few lines with no design decisions; then it ships as a commit on `main` and has no subtasks. Otherwise it's `large` and ships on a branch + PR (or on `main` for a hotfix the user asks for).

Field values map to these workspace labels and team `MLM` workflow states:

| Field      | Value                      | Linear                            |
| ---------- | -------------------------- | --------------------------------- |
| **Type**   | `feature`                  | Label `Feature`                   |
| **Type**   | `bug`                      | Label `Bug`                       |
| **Type**   | `refactor`, `improvement`  | Label `Improvement`               |
| **Size**   | `small` / `large`          | Label `size:small` / `size:large` |
| **Ship**   | `main` / `branch + PR`     | Label `ship:main` / `ship:branch` |
| **Status** | `todo`                     | State Todo                        |
| **Status** | `in-progress`              | State In Progress                 |
| **Status** | `in-review` (user testing) | State In Progress                 |
| **Status** | `done`                     | State Done (set by the user)      |
| **Status** | `blocked`                  | State Backlog                     |
| **Status** | `canceled` (dropped)       | State Canceled                    |
| **Status** | `duplicate`                | State Duplicate                   |

Team `MLM` only has the states Backlog, Todo, In Progress, Done, Canceled and Duplicate, and custom states can't be added, so an issue being tested by the user stays In Progress (the comment linking the commit/PR marks it ready), and a blocked one goes to Backlog with a comment giving the reason. A task the user drops goes to Canceled.

### Migration (done)

On 2026-10-20/21 the task files that used to live in the repo were migrated to Linear: `mlm-01`..`mlm-31` became `MLM-1`..`MLM-31` (same numbers). Migrated issues keep their original **Branch** value (e.g. `feat/mlm-09-…`) and, like the issues created under the legacy setup, their old metadata fields (**Created**, **Plan**, **Shipped**) and plan documents. They are left as they are.
