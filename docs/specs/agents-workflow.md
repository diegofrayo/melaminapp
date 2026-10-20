# Agents workflow

How a request moves through the agent team in this repo. The setup is defined in `.claude/agents/*.md` and in the Agents section of `CLAUDE.md`, which are the source of truth. If they change, update these diagrams too.

The user only talks to the **coordinator**. The coordinator is read-only: it passes work to `project-manager`, `developer` and `qa` and reports back. The agents never talk to each other directly: they pass work along by writing files (task specs, plans, commits/PRs, QA docs).

- **Agent setup** (`.claude/agents/*.md`, the Agents section of `CLAUDE.md`, this file) is edited by `project-manager` (no task file) and committed by `developer` directly on `main` when the user asks.
- **Markdown-only commits** (every staged file is `.md`: leftover docs after QA PASS, agent setup, backlog tasks) are made by `developer` with `git commit --no-verify`, skipping the pre-commit hook. If any non-`.md` file is staged, the hooks run as usual.
- **PR titles** are `[<task ID>] <task title>`, e.g. `[mlm-01] Moving mode to avoid accidental moves while exploring the scene`.
- **Browser checks** by `developer` and `qa` run at a **2048x1144** viewport. Nobody tests, reports, plans or fixes layout below 1024x768, the smallest supported viewport; the user checks 1024x768 by hand (see "Supported viewports" in `docs/specs/editor-layout.md`).
- **Task duration**: `developer` stamps the task's **Started** time once, when it first sets the task `in-progress`. `qa` fills **Finished** and **Duration** on PASS (wall-clock, so fix rounds count). The coordinator reports the duration to the user.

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
    DEV -->|ship-changes| GIT[("main commit / branch + PR<br/>[mlm-XX] title")]

    QA -->|reads| T & P & GIT
    QA -->|"writes QA review + status,<br/>Finished + Duration"| T & P
    QA -->|writes| QAD[("docs/qa/*.md")]

    PM -.->|writes| AG[(".claude/agents/*.md, CLAUDE.md Agents,<br/>docs/specs/agents-workflow.md")]
    DEV -.->|"commits on main"| AG
```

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
        DEV-->>C: Branch + PR URL ([mlm-XX] title)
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
