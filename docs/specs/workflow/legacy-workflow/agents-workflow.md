# Agents workflow

How a request moves through the agent team in this repo. The setup is defined in `.claude/agents/*.md` and in the Agents section of `CLAUDE.md`, which are the source of truth. If they change, update these diagrams too.

The user only talks to the **coordinator**. The coordinator is read-only (it never writes files and only runs read-only `linearis` commands): it passes work to `project-manager`, `developer` and `qa` and reports back. The agents never talk to each other directly: they pass work along through **Linear** (issues, plan documents, comments) and git (commits/PRs), plus the repo docs (`docs/specs/`, `docs/qa/`).

- **Tasks live in Linear**: every task is an issue in team `MLM`, project "Melaminapp" (see "Linear" below). There are no task or plan files in the repo anymore. The original design rationale and roadmap is `docs/specs/initial-implementation.md`, a historical record that isn't rewritten to match the current code.
- **Agent setup** (`.claude/agents/*.md`, the Agents section of `CLAUDE.md`, this file) is edited by `project-manager` (no issue) and committed by `developer` directly on `main` when the user asks.
- **Markdown-only commits** (every staged file is `.md`: leftover `docs/qa/` and `docs/specs/` after QA PASS, agent setup) are made by `developer` with `git commit --no-verify`, skipping the pre-commit hook. If any non-`.md` file is staged, the hooks run as usual.
- **Branches** are `<type>/mlm-<n>-<task-name-in-kebab-case>`, all lowercase, with the issue number from the identifier, e.g. `feat/mlm-9-group-ungroup-in-context-menu` for `MLM-9`.
- **PR titles** are `[MLM-<n>] <issue title>`, with no period, e.g. `[MLM-9] Selection actions (group/ungroup, hide, duplicate, delete) in the right-click menu`.
- **Old names stay**: closed PRs and merged branches keep the names they were created with (e.g. `feat/mlm-09-…`, `[mlm-09] …`) and are never renamed. Only new branches and PRs use the format above.
- **Browser checks** by `developer` and `qa` run at a **2048x1144** viewport. Nobody tests, reports, plans or fixes layout below 1024x768, the smallest supported viewport; the user checks 1024x768 by hand (see "Supported viewports" in `docs/specs/editor-layout.md`).
- **Task duration**: `developer` stamps the issue's **Started** time once, when it first moves the issue to In Progress. `qa` fills **Finished** and **Duration** on PASS (wall-clock, so fix rounds count). The coordinator reports the duration to the user.

## Linear

- **Target**: team `MLM` (dedicated to melaminapp; https://linear.app/diegofrayo/team/MLM/overview), project "Melaminapp" (https://linear.app/diegofrayo/project/melaminapp-a932827d2492/overview). Every issue belongs to that project. Moving an issue between teams can drop its project, so after creating or moving an issue, check that it's in "Melaminapp" and set it if it isn't. Plan documents are attached to their issue only, not to the project (Linear can't attach a document to both an issue and a project): find one through the issue's **Plan** field or with `linearis documents list --issue MLM-<n>`.
- **Tool**: the `linearis` skill (`.agents/skills/linearis/SKILL.md`), which runs the `linearis` CLI through Bash. Run `linearis <domain> usage` before acting; don't guess flags.
- **Access**: `project-manager`, `developer` and `qa` can run any `linearis` command (`project-manager` uses Bash only for `linearis`). The coordinator's `tools` only allow read-only commands (`linearis usage`, `<domain> usage`, and `read`/`list`/`search` on issues, projects and documents) and it never changes anything in Linear. Its read-only restriction is enforced by its prompt and `tools` list; there are no deny rules in `.claude/settings.json`, by decision. If those command patterns turn out not to match the CLI, they get adjusted then.
- **IDs**: the task ID **is** the Linear issue identifier, `MLM-<n>`, assigned by Linear when `project-manager` creates the issue (no manual numbering). Agents and the coordinator refer to tasks by identifier, and pass the issue (and plan document) URL in hand-offs.
- **Titles**: the issue title is just the task title, with no ID prefix, e.g. `Scene axes: fix flicker when zoomed out and fade out the line ends`.

### Issue format

| Task data                                                                                           | Linear                                                                 |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ID + title                                                                                          | Issue `MLM-<n>` titled `<Title>`, in team `MLM`, project "Melaminapp"                                                         |
| Status                                                                                              | Workflow state (see the mapping below)                                                                                         |
| Type, Size, Ship                                                                                    | Labels (see the mapping below)                                                                                                 |
| **Created**, **Source**, **Branch**, **Plan**, **Shipped**, **Started**, **Finished**, **Duration** | Metadata block at the top of the description (**Shipped**: the PR URL, or the commit hashes on `main`, comma-separated)        |
| Request, Problem, Proposed approach, Acceptance criteria, Decisions, Notes, Open questions           | Description, below the metadata block                                                                                          |
| Progress notes, the shipped PR/commit                                                               | Issue comments (the PR can also be an attachment)                                                                              |
| Each QA review round                                                                                | A separate issue comment headed `### QA review round <n>: YYYY-MM-DD: PASS \| FAIL`                                            |
| Plan (large tasks)                                                                                  | A Linear document titled `Plan: <Title>`, attached to the issue (not to the project), linked from the issue's **Plan** field     |
| Source of a backlog issue from QA findings                                                          | **Source** field plus a related relation to the reviewed issue                                                                 |
| Duplicate of another task                                                                           | State Duplicate plus a duplicate-of relation to the original issue                                                             |

The description and plan templates are in `.claude/agents/project-manager.md`. Agents that edit a field of the metadata block (or tick a checkbox) read the current description first and write it back with only that change. The plan document's **Status** is set to `in-progress` by `developer` while task groups remain, `in-review` by `developer` once all are done, and `done` by `qa` on PASS.

Field values map to these workspace labels and team `MLM` workflow states:

| Field      | Value                     | Linear                            |
| ---------- | ------------------------- | --------------------------------- |
| **Type**   | `feature`                 | Label `Feature`                   |
| **Type**   | `bug`                     | Label `Bug`                       |
| **Type**   | `refactor`, `improvement` | Label `Improvement`               |
| **Size**   | `small` / `large`         | Label `size:small` / `size:large` |
| **Ship**   | `main` / `branch + PR`    | Label `ship:main` / `ship:branch` |
| **Status** | `todo`                    | State Todo                        |
| **Status** | `in-progress`             | State In Progress                 |
| **Status** | `in-review`               | State In Progress                 |
| **Status** | `done`                    | State Done                        |
| **Status** | `blocked`                 | State Backlog                     |
| **Status** | `canceled` (dropped)      | State Canceled                    |
| **Status** | `duplicate`               | State Duplicate                   |

Team `MLM` only has the states Backlog, Todo, In Progress, Done, Canceled and Duplicate, and custom states can't be added, so `in-review` stays In Progress (the PR/commit comment marks it ready for review) and `blocked` goes to Backlog with a comment giving the reason. `project-manager` moves a task the user drops to Canceled, and a task that duplicates another one to Duplicate, linking it to the original with `linearis issues update <issue> --duplicate-of <original>`. Backlog issues from QA's out-of-scope findings get `--relates-to <reviewed issue>` besides their **Source** field.

### Migration (done)

On 2026-10-20/21 the task files that used to live in the repo were migrated to Linear with the table above: `mlm-01`..`mlm-31` became `MLM-1`..`MLM-31` (same numbers, no placeholders needed). The task with status `archived` (mlm-31) maps to Canceled. Migrated issues keep their original **Branch** value (e.g. `feat/mlm-09-…`), each old QA review round is its own comment, and the plans of MLM-2, 9, 11, 14, 19 and 22 are plan documents attached to their issues. The old task and plan files were removed from the repo, and the original design rationale and roadmap moved to `docs/specs/initial-implementation.md`.

## 1. Who talks to whom

```mermaid
flowchart LR
    U([User]) <--> C{{Coordinator}}

    C -->|"request + user's answers"| PM[project-manager]
    C -->|"MLM-n + plan document"| DEV[developer]
    C -->|"MLM-n + plan document + commit or PR"| QA[qa]

    PM -->|"creates / updates (linearis)"| ISS[("Linear issue MLM-n<br/>team MLM, project Melaminapp")]
    PM -->|"writes (large tasks)"| PD[("Linear plan document<br/>attached to MLM-n")]

    DEV -->|reads| ISS & PD
    DEV -->|writes| SRC[("src/**, docs/specs/")]
    DEV -->|"state, Started, notes,<br/>PR/commit comment"| ISS
    DEV -->|"task status + notes"| PD
    DEV -->|ship-changes| GIT[("main commit / branch + PR<br/>[MLM-n] title")]

    QA -->|reads| ISS & PD & GIT
    QA -->|"QA review comment,<br/>Done + Finished + Duration"| ISS
    QA -->|"status done"| PD
    QA -->|writes| QAD[("docs/qa/*.md")]

    PM -.->|writes| AG[(".claude/agents/*.md, CLAUDE.md Agents,<br/>docs/specs/agents-workflow.md")]
    DEV -.->|"commits on main"| AG

    C -.->|"reads only (linearis)"| ISS & PD
```

## 2. How the coordinator routes a request

```mermaid
flowchart TD
    R([User request]) --> K{What kind?}

    K -->|Question| A[Coordinator answers from the code<br/>or delegates a deep dive]
    K -->|Docs only| D["How the app works → developer (docs/specs)<br/>Manual tests → qa (docs/qa)"]
    K -->|Agent setup change| AS1[PM: edits agents, CLAUDE.md Agents,<br/>workflow diagrams; no issue]
    AS1 --> AS2[Coordinator summarizes for the user]
    AS2 -->|user asks to commit| AS3["Developer: commit on main<br/>--no-verify if only .md files"]
    K -->|Existing backlog issue| BL[Resolve its open questions with the user] --> SZ
    K -->|Implementation| SZ{Size?}

    SZ -->|"small: few lines, no design choices"| S1[PM: issue<br/>size:small, ship:main]
    SZ -->|"large: feature / bug / refactor"| L0{Ambiguous?}

    %% Small change
    S1 --> S2{Open questions?}
    S2 -->|yes| S3[Ask user → relay to PM] --> S4
    S2 -->|no| S4[Developer: implement + commit on main]
    S4 --> S5[QA: review commit vs issue]
    S5 -->|FAIL| S6{2 failed rounds?}
    S6 -->|no| S4
    S6 -->|yes| ESC([Escalate to user])
    S5 -->|PASS| OOS

    %% Large change
    L0 -->|yes| L1[Ask user] --> L2
    L0 -->|no| L2[PM: issue size:large<br/>+ plan document]
    L2 --> L3([User approves plan?])
    L3 -->|changes| L2
    L3 -->|approved| L4[Developer: implement task groups<br/>on branch + open/update PR]
    L4 --> L5[QA: review PR vs issue + plan]
    L5 -->|FAIL| L6{2 failed rounds?}
    L6 -->|no| L7[Developer fixes on same branch] --> L5
    L6 -->|yes| ESC
    L5 -->|PASS| OOS

    %% Shared ending
    OOS{Out-of-scope findings?}
    OOS -->|yes| BK[PM: backlog issues<br/>state Todo, related to MLM-n] --> FIN
    OOS -->|no| FIN["Developer commits leftovers:<br/>docs/qa, docs/specs<br/>--no-verify if only .md files"]
    FIN --> REP([Report to user:<br/>commit/PR, QA verdict, task duration,<br/>issue, files, backlog])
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
    PM-->>C: MLM-n issue URL + plan document URL
    C->>U: Links + summary, approve?
    U->>C: Approved (or changes → back to PM)

    loop One task group at a time (T1–T3, T4–T6…)
        C->>DEV: Implement Tn of MLM-n's plan
        Note over DEV: First group only: In Progress + Started
        DEV-->>C: Branch + PR URL ([MLM-n] title), linked in the issue
    end

    C->>QA: MLM-n + plan + PR + branch
    QA-->>C: FAIL (QA review comment on the issue)
    C->>DEV: Fix on same branch
    DEV-->>C: PR updated
    C->>QA: Review again
    QA-->>C: PASS (issue Done) + Duration + docs/qa/*.md + out-of-scope findings

    C->>PM: Findings → backlog issues
    PM-->>C: MLM-m issues (Todo, related to MLM-n)
    C->>DEV: Commit leftovers (docs/qa, docs/specs) to branch
    Note over DEV: Only .md files: git commit --no-verify
    DEV-->>C: PR updated
    C->>U: PR link, QA verdict, duration, issue, files, backlog
```

For a small change it works the same way, with three differences:

- There's no plan document.
- The coordinator doesn't wait for the user's approval unless the issue has open questions.
- Everything is committed directly on `main` and the coordinator reports a commit hash instead of a PR link.

In both workflows, a PR is never merged by the agents.
