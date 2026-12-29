---
name: contract-first-design
description: >-
  Turn agreed R1–R2 boundaries and write ownership into validated contracts
  in vNNN/03-contracts/. Use to author or evolve OpenAPI, Protobuf, AsyncAPI,
  JSON Schema, DDL, state transition tables and canonical payloads for design handoff.
---

# Contract-first design

Write only the contracts implied by the agreed HLD and ownership map, under the active draft’s `vNNN/03-contracts/`.
Keep external repositories read-only. Check `00-manifest.json` when present.
If the version is `LOCKED`, refer the change to the architect for a new `vNNN`.

Load the guides for the boundaries in scope before editing.

- HTTP or RPC → [Operations and responses](references/http-api-contracts.md)
- Events or changes to published contracts → [Envelopes and evolution](references/events-and-evolution.md)
- Stored facts or state changes → [Constraints and transitions](references/state-machines-and-data-contracts.md)

## Separate decisions from encoding

Trace flows to the relevant views and active ADRs. For brownfield changes, start from the Reuse Map and published contracts.
Invoke the skill tool only for open decisions, with a separate call for each applicable bare name.

| Open decision | Skill |
| --- | --- |
| External contract version, provider semantics or compatibility evidence that could change the binding | `system-research` |
| Delivery, changes between selection and execution, retries, replay, outbox or saga semantics | `service-contract` |
| Service boundaries, consistency or moving write authority | `system-design` |
| PostgreSQL keys, constraints or ownership | `postgres-schema` |
| Competing writers, commit boundaries or isolation in PostgreSQL | `postgres-transaction` |
| ClickHouse modeling | `clickhouse-model` |
| Threat model, trust policy or negative security oracles | `security-and-tenancy` |

If the outcome remains ambiguous, report the affected contract ID and the consequence of guessing to the architect. Pause the affected change. Reopen any conflicting Owner decision.

## Encode once

- Give operations, messages and entities stable IDs. Reuse shared types by reference. Keep private helpers out.
- Link each mutation to its agreed commit boundary. For external calls, webhooks and consumers, bind the agreed idempotency key source, scope, deduplication store, TTL and duplicate outcome. Include chunk size and resume cursor for batches and backfills.
- Use native constraints first. Bind remaining rules to keyed records with a checkable schema or to existing decision IDs. Never restate fields in prose or ship `...`, `TODO` or other stubs.
- Supply canonical examples covering success, meaningful boundaries and defined errors. Bind each to its exact version, direction and schema.

## Verify before R3 review

Run the applicable branch checks against the delivered files. Parse every example and validate it against its bound schema. Reject duplicate keys and unresolved references. Keep invalid probes outside the canonical set. For DDL or transitions, [verify the surviving state](references/state-machines-and-data-contracts.md#verify-the-surviving-state) before reporting behavioral coverage.
Resolve explicit operation references in `02-architecture/specs/`. Check the depicted flows against actual contracts and identify write authority per resource. Return stable references for every constrained `Entity.field` and applicable FR, INV and ADR IDs.
Report artifact paths, commands and what each validator established. Separate parsing, fixture results and pending application tests. Mark missing validators, fixtures or decisions as explicit gaps. Leave package review and `LOCK` to the harness.
