# Agents workflow

How a request moves through the agent team in this repo. The setup is defined in `.claude/agents/*.md` and in the Agents section of `CLAUDE.md`, which are the source of truth. If they change, update these diagrams too.

The user only talks to the **coordinator**. The coordinator is read-only (it never writes files and only runs read-only `linearis` commands): it passes work to `project-manager`, `developer` and `qa` and reports back. The agents never talk to each other directly: they pass work along by writing files (task specs, plans, commits/PRs, QA docs).

- **Agent setup** (`.claude/agents/*.md`, the Agents section of `CLAUDE.md`, this file) is edited by `project-manager` (no task file) and committed by `developer` directly on `main` when the user asks.
- **Markdown-only commits** (every staged file is `.md`: leftover docs after QA PASS, agent setup, backlog tasks, deleting migrated task and plan files) are made by `developer` with `git commit --no-verify`, skipping the pre-commit hook. If any non-`.md` file is staged, the hooks run as usual.
- **Branches** are `<type>/mlm-<n>-<task-name-in-kebab-case>`, all lowercase, with the task number not zero-padded, e.g. `feat/mlm-9-group-ungroup-in-context-menu`.
- **PR titles** are `[MLM-<n>] <task title>`, with no period, e.g. `[MLM-9] Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu`. The file-based ID converts by uppercasing the prefix and dropping the zero padding (`mlm-09` → `MLM-9`).
- **Old names stay**: closed PRs and merged branches keep the names they were created with (e.g. `feat/mlm-09-…`, `[mlm-09] …`) and are never renamed. Existing task and plan files keep their file names (`docs/tasks/mlm-09-<slug>.md`) until they're migrated to Linear. Only new branches and PRs use the format above.
- **Browser checks** by `developer` and `qa` run at a **2048x1144** viewport. Nobody tests, reports, plans or fixes layout below 1024x768, the smallest supported viewport; the user checks 1024x768 by hand (see "Supported viewports" in `docs/specs/editor-layout.md`).
- **Task duration**: `developer` stamps the task's **Started** time once, when it first sets the task `in-progress`. `qa` fills **Finished** and **Duration** on PASS (wall-clock, so fix rounds count). The coordinator reports the duration to the user.
- **Linear**: every agent has the `linearis` skill. Tasks are being migrated to Linear (see "Linear (in transition)" below); the diagrams describe the file-based workflow, which still applies until the migration is complete.

## Linear (in transition)

Tasks are being migrated from `docs/tasks/` to Linear. **Until the migration is complete, the file-based workflow in this document still applies**: task and plan files are the hand-off, and agents use Linear only when the coordinator asks for it (e.g. migrating a task, reading an issue).

- **Target**: team `MLM` (dedicated to melaminapp; created by the user, https://linear.app/diegofrayo/team/MLM/overview), project "melaminapp" (https://linear.app/diegofrayo/project/melaminapp-a932827d2492/overview).
- **Tool**: the `linearis` skill (`.agents/skills/linearis/SKILL.md`), which runs the `linearis` CLI through Bash. Run `linearis <domain> usage` before acting; don't guess flags.
- **Access**: `project-manager`, `developer` and `qa` can run any `linearis` command (`project-manager` uses Bash only for `linearis`). The coordinator's `tools` only allow read-only commands (`linearis usage`, `<domain> usage`, and `read`/`list`/`search` on issues, projects and documents) and it never changes anything in Linear. Its read-only restriction is enforced by its prompt and `tools` list; there are no deny rules in `.claude/settings.json`, by decision. If those command patterns turn out not to match the CLI, they get adjusted then.
- **IDs**: the task ID **is** the Linear issue identifier, `MLM-<n>` (`mlm-01` becomes `MLM-1`, `mlm-09` becomes `MLM-9`). Linear can't set custom identifiers: it numbers issues sequentially per team, so the IDs only line up if tasks are migrated in order (see "Migration order" below).
- **Titles**: the issue title is just the task title, with no ID prefix, e.g. `Scene axes: fix flicker when zoomed out and fade out the line ends`.

### Migration format

How a `docs/tasks/<key>.md` file (and its plan) maps to Linear:

| Task file                                                                                 | Linear                                                                                                        |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `# <ID>: <Title>`                                                                         | Issue `MLM-<n>` (identifier matches the task ID) titled `<Title>`, in team `MLM`, project "melaminapp"        |
| **Status**                                                                                | Workflow state (see the mapping below)                                                                        |
| **Type**, **Size**, **Ship**                                                              | Labels (see the mapping below)                                                                                |
| **Created**, **Source**, **Shipped**, **Started**, **Finished**, **Duration**, **Branch** | Metadata block at the top of the description                                                                  |
| Request, Problem, Proposed approach, Acceptance criteria, decisions, notes                | Description, below the metadata block                                                                         |
| Each QA review round                                                                      | A separate issue comment                                                                                      |
| Plan (`docs/plans/<key>.md`)                                                              | A Linear document attached to the project/issue                                                               |

**Migration order**: tasks are migrated into team `MLM` strictly in ascending ID order (`mlm-01`, `mlm-02`, `mlm-03`, …), one issue per ID, so `mlm-<nn>` becomes `MLM-<nn without zero padding>`. Before creating an issue, check that the team's next identifier is the expected one; if it isn't, stop and report it instead of creating the issue. If an ID has no task file (a gap in the numbering), create a placeholder issue titled `Placeholder (unused ID)` in state Canceled, with no labels, to keep the numbering aligned. The **Branch** in the metadata block keeps the task's original value (e.g. `feat/mlm-09-…`); it isn't renamed. Moving an issue between teams can drop its project, so after creating or moving an issue, check that it's in the "melaminapp" project (linked to team `MLM`) and set it if it isn't. Pilot: `mlm-01` is now `MLM-1` (https://linear.app/diegofrayo/issue/MLM-1/scene-axes-fix-flicker-when-zoomed-out-and-fade-out-the-line-ends).

Field values map to these workspace labels and team `MLM` workflow states:

| Task file field | Value                     | Linear                            |
| --------------- | ------------------------- | --------------------------------- |
| **Type**        | `feature`                 | Label `Feature`                   |
| **Type**        | `bug`                     | Label `Bug`                       |
| **Type**        | `refactor`, `improvement` | Label `Improvement`               |
| **Size**        | `small` / `large`         | Label `size:small` / `size:large` |
| **Ship**        | `main` / `branch + PR`    | Label `ship:main` / `ship:branch` |
| **Status**      | `todo`                    | State Todo                        |
| **Status**      | `in-progress`             | State In Progress                 |
| **Status**      | `in-review`               | State In Progress                 |
| **Status**      | `done`                    | State Done                        |
| **Status**      | `blocked`                 | State Backlog                     |
| (no task file)  | placeholder for a gap     | State Canceled, no labels         |

Team `MLM` only has the states Backlog, Todo, In Progress, Done, Canceled and Duplicate, and custom states can't be added, so `in-review` maps to In Progress and `blocked` to Backlog.

After a task is migrated, `project-manager` lists the migrated task file and its plan (when it has one) in its report, and `developer` deletes them from the repo in a Markdown-only commit on `main` (`git commit --no-verify`). Plans like `docs/plans/mlm-01-initial-implementation.md` that aren't a migrated task's plan stay.

## 1. Who talks to whom

```mermaid
flowchart LR
    U([User]) <--> C{{Coordinator}}

    C -->|"request + user's answers"| PM[project-manager]
    C -->|"task / plan path"| DEV[developer]
    C -->|"task / plan path + commit or PR"| QA[qa]

    PM -->|writes| T[("docs/tasks/mlm-XX-*.md")]
    PM -->|writes| P[("docs/plans/mlm-XX-*.md")]

    DEV -->|reads| T & P
    DEV -->|writes| SRC[("src/**, docs/specs/")]
    DEV -->|"writes status + Started"| T
    DEV -->|ship-changes| GIT[("main commit / branch + PR<br/>[MLM-n] title")]

    QA -->|reads| T & P & GIT
    QA -->|"writes QA review + status,<br/>Finished + Duration"| T & P
    QA -->|writes| QAD[("docs/qa/*.md")]

    PM -.->|writes| AG[(".claude/agents/*.md, CLAUDE.md Agents,<br/>docs/specs/agents-workflow.md")]
    DEV -.->|"commits on main"| AG

    C -.->|"reads only (linearis)"| LIN[("Linear: team MLM,<br/>project melaminapp")]
    PM -.->|"migrates tasks when asked (linearis)"| LIN
    DEV -.->|"deletes migrated task + plan files<br/>(.md-only commit on main)"| T & P
```

The dotted Linear edges are the transition: `developer` and `qa` can also use `linearis` when the coordinator asks, but until the migration is complete the files above stay the hand-off.

## 2. How the coordinator routes a request

```mermaid
flowchart TD
    R([User request]) --> K{What kind?}

    K -->|Question| A[Coordinator answers from the code<br/>or delegates a deep dive]
    K -->|Docs only| D["How the app works → developer (docs/specs)<br/>Manual tests → qa (docs/qa)"]
    K -->|Agent setup change| AS1[PM: edits agents, CLAUDE.md Agents,<br/>workflow diagrams; no task file]
    AS1 --> AS2[Coordinator summarizes for the user]
    AS2 -->|user asks to commit| AS3["Developer: commit on main<br/>--no-verify if only .md files"]
    K -->|Existing backlog task| BL[Resolve its open questions with the user] --> SZ
    K -->|Implementation| SZ{Size?}

    SZ -->|"small: few lines, no design choices"| S1[PM: task file<br/>Size small, Ship main]
    SZ -->|"large: feature / bug / refactor"| L0{Ambiguous?}

    %% Small change
    S1 --> S2{Open questions?}
    S2 -->|yes| S3[Ask user → relay to PM] --> S4
    S2 -->|no| S4[Developer: implement + commit on main]
    S4 --> S5[QA: review commit vs task]
    S5 -->|FAIL| S6{2 failed rounds?}
    S6 -->|no| S4
    S6 -->|yes| ESC([Escalate to user])
    S5 -->|PASS| OOS

    %% Large change
    L0 -->|yes| L1[Ask user] --> L2
    L0 -->|no| L2[PM: task file Size large<br/>+ plan in docs/plans]
    L2 --> L3([User approves plan?])
    L3 -->|changes| L2
    L3 -->|approved| L4[Developer: implement task groups<br/>on branch + open/update PR]
    L4 --> L5[QA: review PR vs task + plan]
    L5 -->|FAIL| L6{2 failed rounds?}
    L6 -->|no| L7[Developer fixes on same branch] --> L5
    L6 -->|yes| ESC
    L5 -->|PASS| OOS

    %% Shared ending
    OOS{Out-of-scope findings?}
    OOS -->|yes| BK[PM: backlog tasks<br/>Status todo] --> FIN
    OOS -->|no| FIN["Developer commits leftovers:<br/>docs/qa, QA review, backlog tasks<br/>--no-verify if only .md files"]
    FIN --> REP([Report to user:<br/>commit/PR, QA verdict, task duration,<br/>files, backlog])
```

## 3. A large feature step by step (in time order)

```mermaid
sequenceDiagram
    actor U as User
    participant C as Coordinator
    participant PM as project-manager
    participant DEV as developer
    participant QA as qa

    U->>C: Feature request
    opt Ambiguous
        C->>U: Clarifying questions
        U->>C: Answers
    end
    C->>PM: Exact request + answers
    PM-->>C: docs/tasks/mlm-XX.md + docs/plans/mlm-XX.md
    C->>U: Paths + summary, approve?
    U->>C: Approved (or changes → back to PM)

    loop One task group at a time (T1–T3, T4–T6…)
        C->>DEV: Implement Tn of plan
        Note over DEV: First group only: stamps Started
        DEV-->>C: Branch + PR URL ([MLM-n] title)
    end

    C->>QA: Task + plan + PR + branch
    QA-->>C: FAIL (findings in plan's QA review)
    C->>DEV: Fix on same branch
    DEV-->>C: PR updated
    C->>QA: Review again
    QA-->>C: PASS + Duration + docs/qa/*.md + out-of-scope findings

    C->>PM: Findings → backlog tasks
    PM-->>C: docs/tasks/mlm-YY.md (todo)
    C->>DEV: Commit leftovers to branch
    Note over DEV: Only .md files: git commit --no-verify
    DEV-->>C: PR updated
    C->>U: PR link, QA verdict, duration, files, backlog
```

For a small change it works the same way, with three differences:

- There's no plan.
- The coordinator doesn't wait for the user's approval unless the task has open questions.
- Everything is committed directly on `main` and the coordinator reports a commit hash instead of a PR link.

In both workflows, a PR is never merged by the agents.
