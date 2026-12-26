---
name: brownfield-discovery
description: >-
  Ground a brownfield design in an existing codebase before interviewing the
  Owner. Use for Stage 0B discovery, tracing hidden consumers of a live API,
  event or shared schema, finding seams and reuse points, or planning a
  phased replacement while old clients still run.
---

# Brownfield discovery

Who depends on today's behavior, and where can it change without breaking them?

Keep target repositories and live systems read-only. Specify tests, traffic shifts
and recovery procedures without executing them. Protect secrets and private data.

- **Discovery** — Before inspecting a target or checking a scout report, read
  [As-Is and reuse audit](references/as-is-and-reuse-audit.md).
- **Transition** — When designing coexistence or retirement after Gate 1, read
  [Transitional migrations](references/transitional-migrations.md).

## Stage 0B · Before the Owner interview

For Archetype C, the Principal Architect first dispatches `codebase-scout` in a
fresh context with the target paths, stated goal, scope and audit guide. Request
a missing target or snapshot before discovery. Report any gap in isolation.

As scout, return only verified `Observed Facts` and evidence gaps. Anchor each
fact to an exact `file:line` across the `As-Is` topology, contracts, schemas,
seams, blast radius and `Reuse Map`. Stop before questions or target design.

As Architect, check the evidence before updating the ledger. Keep inferences in
`Reversible Assumptions` only when a wrong guess is safe to undo. Put unresolved
facts that could change scope, safety or feasibility in `Blocking Unknowns`.
Take only remaining decisions and gaps into the interview.

## R1–R2 · What must survive the transition?

After scope approval, show current and transitional paths for the same flow.
Keep the working path if replacing it buys nothing. After Gate 2, trace a
failure through the approved owners and contracts, including a write accepted
just before rollback. Mark the point of no return.

## Where does responsibility change?

As Architect, invoke the skill tool by bare name for each applicable branch.

- Owner interview after discovery → `intake-and-grilling`
- Cutover protocol or transfer of write authority → `system-design`
- PostgreSQL rolling DDL mechanics → `postgres-migration`
- Verification and package preparation → `design-qa-and-handoff`
- Task breakdown in a fresh context after Owner `LOCK` → `decompose-tasks`
