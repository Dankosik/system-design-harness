# Session Workflow

Drive the session as an interactive, time-respecting system design interview that tightens from scope and user flows into verified contracts, locked artifacts, and coding-agent tasks.

## Project Setup & Resuming

Create one folder per design: `projects/<YYYY-MM-DD>-<slug>/v001/`.
When resuming an existing project, read `ledger.md`, `00-manifest.json` (if present), `04-adr/`, and the latest frame list before asking any question. Honor locked gates unless the Owner explicitly reopens a decision via a new `vNNN` or superseding ADR.

Ensure the live Excalidraw board is running and open in the Owner's browser before drawing (`make board` or see [whiteboard.md](whiteboard.md)).

## Adaptive Archetypes (Stage 0)

Match ceremony to irreversibility and blast radius. Classify the project at the start and confirm the archetype with the Owner:

| Archetype | When it applies | Required Frames | Required Gates & Review |
| :--- | :--- | :--- | :--- |
| **A — Compact** | Single service + single store, low blast radius, reversible choices | `F1` Context/Flows, `F2` HLD & Data (add `F3`/`F4` only if stateful or external side effects) | R0 → R1 (merged HLD + Contracts) → R3 (1 blind `architecture-critic`) → R4 (`task-decomposer`) |
| **B — Distributed / High-Stakes** | Money, ledgers, queues, write races, multi-tenant isolation, strict durability/SLA, multiple services | `F1`, `F2`, `F3` Ownership/State, `F4a/F4b` Sequence & Failure Traces (optional `F5` Deployment) | Full R0 → R1 → R2 → R3 (parallel blind critique + skeptical `review-verifier`) → R4 |
| **C — Brownfield** | Changes on top of an existing codebase, live traffic, or shared schema | `As-Is` + `Reuse Map` from `codebase-scout`, then `F1–F4` covering seams and transitional state | Mandatory R0B scout before grilling; `Expand → Migrate → Contract` & `Characterization Tests` in R2/R4; R3 with `review-verifier` |

## Anti-Sunk-Cost Draft Rule

During R0–R2, keep proposals intentionally compact and unpolished (tables, bullets, Y-statements, live Excalidraw frames). Assemble full specification prose only at R3 freeze so the Owner challenges structural flaws early instead of rubber-stamping a wall of text.

## Rounds & Gates

### R0 — Grounding, Scope & User Flows
- **Brownfield (C):** Dispatch `codebase-scout` first to populate `Observed Facts`, `As-Is` topology, live contracts, seams, and `Reuse Map`. Never ask the Owner what the repo proves.
- Run structured discovery per [grilling.md](grilling.md): establish real load (`~10x` horizon), appetite, actors, 1–2 primary user journeys (`Pivotal Events` + `Read Models`), at least **3 plausible `Non-Goals`**, and all decision-reversing ASRs.
- Draw **`F1` (System Context & User Journeys)** live on Excalidraw with the system as a single black box.
- **Gate 1 (Type-1 Lock):** Owner confirms Goals, `Non-Goals`, key user flows, quantified NFRs, and that zero `Blocking Unknowns` remain. *Do not propose stack, tables, or internal services before Gate 1 passes.*

### R1 — Contracts, Data Ownership & Smallest End-to-End HLD
- Define write authority (single writer per entity), core entities/state transitions, and caller-visible promises (load `service-contract` when retries, idempotency, or async handoffs enter scope).
- Draw **`F2` (High-Level Architecture: Apps, Stores & Trust Zones)** starting from one modular service and one boring store. Trace 1–2 primary user flows end-to-end (`① → ② → ③`) across the live board.
- For stateful or multi-store systems, draw **`F3` (Data Ownership & State Lifecycle)**.
- On genuine Type-1 forks, present one clear recommendation with rejected alternatives and a concrete `Reopen if` trigger; record settled choices in `04-adr/`.
- **Gate 2 (Type-1 Lock):** Owner approves HLD topology, write ownership, and external API/event contract boundaries. *(Archetype A may proceed directly to R3 once machine-readable contracts and DDL are written.)*

### R2 — Targeted Deep Dives & Hardening *(Archetypes B & C)*
- Select only the 1–3 highest-risk, hardest-to-reverse seams (load `system-design`, `service-contract`, or DB skills on demand): lost replies/idempotency, isolation/write skew, outbox/workers, hot keys, backlog/overload, tenant isolation, or rolling migrations (`Expand → Migrate → Contract`).
- Draw **`F4a/F4b` (Critical Sequence & Failure Traces)** with explicit `COMMIT LINE / POINT OF NO RETURN` and `[! T/O]` / `[! ACK LOST]` recovery paths.
- Run a **Load-Bearing Audit** across `F2`: challenge every service, queue, cache, and secondary store; remove any box whose deletion breaks no stated requirement.
- Build the Failure Model table (`Dependency | Soft/Hard Failure | Timeout/Retry/Backoff | Caller Impact`) and negative security/idempotency verification predicates.
- **Gate 3 (Type-1 Lock):** Owner approves failure handling, trust boundaries, migration/rollback plan (if C/B), and accepted trade-offs.

### R3 — Package Freeze, Blind Review & Lock
- Assemble the candidate design package in `vNNN/` per [handoff.md](handoff.md) (specs, machine-readable contracts, ADRs, `acceptance.json`, verified `.excalidraw` + clean PNG frames).
- Run deterministic checks first (`@excalidraw/cli check --strict`, contract schema sanity, ID/edge/contract consistency). Fix hard structural errors before spawning reviewers.
- Dispatch blind fresh-context review per [delegation.md](delegation.md) and [handoff.md](handoff.md#blind-review-protocol-r3). Present confirmed findings concisely to the Owner, apply targeted fixes, and run **Scoped Re-Review** on the diff only (circuit breaker: max 2–3 rounds before escalating to Owner arbitration).
- **Gate 4 (Package `LOCK`):** On Owner sign-off, mark `00-manifest.json` status `LOCKED`. Never mutate a `LOCKED` version in place; start `vNNN+1` if requirements change.

### R4 — Fresh-Context Decomposition & Builder Check
- Dispatch `task-decomposer` in a **fresh context** reading **only** the locked `vNNN/` package (see [handoff.md](handoff.md#fresh-context-builder-check-r4)).
- If the Builder Check raises genuine `Blocking` bifurcations, resolve them with the Owner (recording a ruling or bumping `vNNN+1`), then finalize `06-tasks.json` and `tasks.md`.
- **Done when:** `vNNN/` is `LOCKED`, every `FR`/`INV`/`ADR`/`Entity.field` constraint traces to a task and verification predicate, and the Owner has a self-contained handoff package ready for `implement-tasks` in the target repository.

## Mid-Session Contradiction Stop

If a later round reveals a constraint that contradicts an earlier locked Gate, pause the current round immediately, state the exact conflict in one sentence, offer concrete A/B options with their price, and record a superseding ADR before continuing.
