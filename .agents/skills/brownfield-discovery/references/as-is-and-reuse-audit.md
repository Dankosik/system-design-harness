# As-Is and reuse audit

Scope the evidence to the proposed change. Identify each repository and inspected
revision or snapshot, including local differences that affect the trace.

## What actually runs?

Start at a real caller or deployed entry point. Follow the call through the
decision, durable change, reply and any deferred effects. Trace reads back to
their source. On the `As-Is` map, label direction, trust crossings, stores,
components, readers and writers, including writers outside the nominal owner.

| Claim | Evidence to pair |
| --- | --- |
| Stack and configuration | Runtime and dependency versions, entry-point wiring and the flag or override that selects a path. |
| API or event contract | Route or topic registration and actual handler, serializer and consumer. Check versions, required fields, defaults, error behavior and retry effects against the published contract. |
| Persisted shape | Migration history and current reads and writes. Check keys, nullability and constraints against what older writers could store. |
| AuthZ and tenancy | Source of the authenticated principal and tenant, then the policy or data access check that limits the operation. Follow background jobs across the same boundary. |
| Telemetry | Emission site and collection or query configuration. For observed usage, identify the authorized runtime evidence, environment, time window and coverage gaps. |

When declarations and implementation disagree, cite both and name the affected
promise. Reserve claims about live behavior for runtime evidence. A declared
metric cannot prove traffic, and a migration file cannot prove the production
schema.

## Who bypasses the obvious caller?

Trace shared identifiers across supplied repositories to find shadow consumers.
Follow wire names, topic bindings, table and view references, scheduled jobs,
exports and access records where available. Check aliases and generated clients
when a symbol search ends at a wrapper.

For each hidden consumer, distinguish observed use from a configured dependency
or a grant that merely permits access. A quiet week cannot clear a month-end
export. Record the scope searched, what remains invisible, which removal it
could block and what evidence would settle it.

## Where is the seam?

A Feathers seam lets behavior vary without editing the code at the point of use.
Identify the enabling point that selects the behavior, such as a binding or
route registration. Cite it and the affected call site. If no seam exists,
show where the dependency is fixed and leave creation to design.

Bound the blast radius by tracing what passes through the seam and what bypasses
it. Name the callers, tenants, persisted records and downstream effects exposed
to a change, and the specific promise each relies on.

## What must a builder reuse?

For each affected responsibility, pair the canonical module, type or utility
(repository-relative `file:line` and exact symbol) with a real caller and the
invariant it protects. Mark what builders must reuse or extend and which
duplicates would bypass the invariant. For generated types, identify the source.
If competing implementations exist, show how the active one is selected or
report the unresolved choice.
