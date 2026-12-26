---
name: security-and-tenancy
description: >-
  Use for architecture and contract decisions about F1/F2 threat modeling,
  trust boundaries, endpoint AuthN/AuthZ, webhook verification, SSRF controls,
  tenant isolation (Pool/Bridge/Silo), BYOK, PII, audit and erasure, or
  negative security tests such as IDOR in acceptance.json.
---

# Security and tenancy

Every protected effect needs an authority, an enforcement point and an observable
denial. Trace these through the design using the same edge and operation IDs.

Load the matching guides before assessing the design.

- **Trust crossings, endpoint permissions, webhooks or URL fetches** → [Trust boundaries and AuthZ](references/trust-boundaries-and-authz.md)
- **Tenant isolation, resource contention, BYOK, PII, audit or deletion** → [Tenancy and data lifecycle](references/tenancy-and-pii.md)
- **Denial contracts or acceptance coverage** → [Negative security oracles](references/negative-security-oracles.md)

## Match the design round

- **R0** — On F1, identify who controls each end of a flow and whose data or
  authority crosses it. Use the ledger and brownfield evidence first. If two
  plausible answers change who may act, where data may go or what must be
  isolated, record a Blocking Unknown and take that choice to the Owner.
  Apply STRIDE-lite to each external crossing. Keep F1 a black box and
  defer internal mechanisms until Gate 1 passes.
- **R1** — On F2, locate the component that can refuse each crossing before
  disclosure or mutation. Apply STRIDE-lite to every F2 crossing, including
  those introduced by internal delegation.
  Cover every endpoint and command in the contract's role and scope matrix.
- **R2** — Trace the highest-risk denial through downstream reads, writes and
  queued work. Include unavailable policy or identity dependencies in the
  Failure Model. Draft the denial predicates alongside the failure traces.
- **Before R3 freeze**, including Compact designs that skip R2, express forbidden
  outcomes as `INV-###` in `01-system-spec.md` and bind them to executable
  `negative_security` predicates in `05-verification/acceptance.json`.
  Never edit a locked version.

When isolation changes the topology after Gate 1, recommend one option with its cost,
rejected alternatives and a concrete `Reopen if` condition for the ADR.

## Check coverage

Compare crossing IDs against enforced controls, contract operations against
matrix rows, and forbidden outcomes against predicate IDs. For each gap,
identify the affected ID and show how a caller could violate the contract
or which missing fact prevents a verdict. In review mode, return findings
without changing the package.

## Route unresolved details

- PostgreSQL transaction scope, RLS context binding or PgBouncer behavior → invoke the skill tool with `postgres-transaction`.
- Full packaging and blind review orchestration → invoke the skill tool with `design-qa-and-handoff` if model-invoked. If user-invoked, direct the user to run it.
- Crypto, JWT or SSRF implementation → leave the contract and tests for the target repository's coding skills. Write no application code here.
