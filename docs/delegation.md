# Delegation & Fresh-Context Boundaries

Use fresh subagents to eliminate sunk-cost bias, preserve the Architect's smart zone, and turn independent review and task decomposition into real falsification checks.

## Dispatch Rules

1. **Always Fresh Context:** Launch every subagent without parent chat history (`fork_turns: "none"` in Codex; fresh subagent invocation in Claude Code / Antigravity). If a client cannot isolate context, report the gap explicitly and do not claim blind review.
2. **Role Assignment:** Select the matching role in `.codex/agents/<role>.toml` when supported; otherwise instruct the fresh subagent to read `.codex/agents/<role>.toml` and `AGENTS.md` before acting.
3. **Sparse Pointers, Stripped Rationale:** Pass exact file paths, archetype (`A`/`B`/`C`), scope, and required output contract. For `architecture-critic` and `review-verifier`, strip chat transcripts and persuasive author prose—pass only primary package artifacts (`vNNN/` files and rendered `frames/*.png`).
4. **Fail Fast Before Fan-Out:** Run deterministic layout and schema checks before spawning parallel review passes. Keep parallel review axes separate during aggregation rather than merging or reranking them into one blurry list.
5. **No Subagent-to-Subagent Chat:** Subagents never debate each other in free-form roundtables (which degrades naming consistency). All routing goes through the Principal Architect.

## Role Contracts

| Role | Inputs | Allowed Writes | Required Output |
| :--- | :--- | :--- | :--- |
| `codebase-scout` | Target repo path(s), stated user goal | None (read-only) | `As-Is` component/store map, live external contracts/schemas, seams, blast radius, `Reuse Map` (file paths + symbols), and verified `Observed Facts` with exact `file:line` pointers. |
| `architecture-critic` | Frozen `vNNN/` files + `frames/*.png` + archetype (and optional assigned lens) | None (read-only) | Verdict (`PASS` / `BLOCKED`), findings anchored to `file/node_id/ADR_id` with **concrete step-by-step failure trace**, violated requirement/invariant, severity (`BLOCKER`/`HIGH`/`MINOR`), and minimal fix; separate visual PNG checks from structural/semantic checks. |
| `review-verifier` | Candidate findings list (without auditor CoT) + `vNNN/` primary files | None (read-only) | Per-finding verdict (`CONFIRMED` / `UNCERTAIN` / `DISMISSED`) with exact evidence from `vNNN/` proving whether the flaw is real, already mitigated elsewhere, or an invented `Added_Requirement`. |
| `task-decomposer` | Locked `vNNN/` package **only** | `06-tasks.json` and `tasks.md` inside `vNNN/` (or Builder Check report if blocked) | Either 1 ranked batch (`<= 5–7`) of `Blocking` bifurcation questions (`A vs B + error cost + default`), OR complete vertical task DAG (`06-tasks.json` + `tasks.md`) + coverage check (`0` orphan requirements/tasks, explicit `Entity.field` citations). |

## Scoped Re-Review Contract (Round 2+)

On re-review after targeted fixes, pass the critic **only**:
- the previous open `BLOCKER`/`HIGH` finding IDs,
- the exact diff of modified files in `vNNN/`, and
- the re-rendered PNG(s) if a diagram changed.

Require a strict per-item verdict (`ADDRESSED | NOT ADDRESSED`) plus checks for regressions on directly adjacent contracts. Do not re-audit untouched sections.

## Coordinator Summary Boundary

Keep raw scout dumps, full reviewer logs, and Excalidraw command output on disk under `vNNN/review/` or `vNNN/scout/`. Report to the Owner only: status, confirmed findings or decisions needed, exact trade-off with a recommendation, and links to updated artifacts or frames.
