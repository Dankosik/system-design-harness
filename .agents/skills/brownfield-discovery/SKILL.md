---
name: brownfield-discovery
description: >-
  Ground a brownfield design in an existing codebase before interviewing the
  Owner. Use for existing system discovery, tracing hidden consumers of a live API,
  event or shared schema, finding seams and reuse points, or planning a
  phased replacement while old clients still run.
---

# Brownfield discovery

Who depends on today's behavior, and where can it change without breaking them?

Keep target repositories and live systems read-only. Specify tests, traffic shifts
and recovery procedures without executing them. Protect secrets and private data.

- **Discovery** — Before inspecting a target or checking a scout report, read
  [As-Is and reuse audit](references/as-is-and-reuse-audit.md).
- **Transition** — When designing coexistence or retirement, read
  [Transitional migrations](references/transitional-migrations.md).

## Before the interview

Inspect the target yourself or dispatch a fresh read-only `codebase-scout` when independent discovery helps. Supply the revision, goal, scope and audit guide. If the target is missing, ask for it.

Anchor observations to the active path and exact source locations. Record relevant consumers, contracts, reuse points and gaps. As scout stop there. As Architect verify the evidence, update the ledger and take only unresolved choices into the interview.

## What must survive?

Keep a working path when replacement buys nothing. For transitions compare current and proposed behavior on the same input. Trace a write accepted just before rollback when applicable. Mark the point of no return.

Invoke the skill tool with `system-design` for ownership transfers or `postgres-migration` for rolling DDL. Carry the reuse map and any compatibility obligations into the draft.
