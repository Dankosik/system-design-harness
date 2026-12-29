---
name: operational-readiness
description: >-
  Turn an agreed architecture into an R2 operational readiness spec. Use for
  failure models and degradation, blast radius and static stability, capacity
  under skew, cloud cost envelopes, or journey SLIs, SLOs and actionable alerts.
---

# Operational readiness

Make the user-visible promise under load and failure testable in `01-system-spec.md`.

## Select the work

For full R2 readiness, build the Failure Model table. Connect each row to the
affected journey, its SLO and detection signal. Check blast radius and cost
drivers. Calculate capacity only where it could change the decision.
For a focused question, use only the relevant guides and return that slice.

- **Failure model, blast radius or F5** → [Check degradation and static stability](references/failure-model-and-degradation.md)
- **A customer reports missing work** → [Trace the incident through recovery](references/failure-model-and-degradation.md#from-a-support-request-to-recovery)
- **Capacity, skew or cost** → [Check one machine and the cost envelope](references/nalsd-capacity-and-cost.md)
- **Journey SLOs, error budgets or alerts** → [Measure the promised outcome](references/slos-and-observability.md)

Start from the ledger, F1 journeys, F2 IDs, contracts and available F4 traces.
For brownfield changes, include the overlap period and effects on existing callers.
For each material number distinguish an Owner target, measured value,
contractual bound, calculation or estimate. Preserve units, source and window.
For calculations show the decisive inputs, uncertainty and limiting value.
If a missing fact changes the recommendation, name the deciding measurement or
Owner choice. Pause on a conflict with a confirmed decision.

## Resolve an open design question

Reuse settled decisions. For open questions, invoke the skill tool by bare
name in a separate call for each applicable skill.

- `system-design` for backpressure, retry budgets, catch-up, partitioning or failover.
- `service-contract` for retry safety, lost replies, duplicate delivery or consumer semantics.
- `security-and-tenancy` for threat modeling, authorization or tenant access boundaries.

Record the resulting limit or promise in the relevant row.

## Hand off the decision

State the recommendation, its price and a measurable `Reopen if` condition.
Include applicable pool limits, deployment assumptions and retention constraints
that a builder cannot infer from code.

For each critical failure, give an acceptance predicate tied to its `FR` or
`INV`. Specify the fault, the observable result and the forbidden effect.
For a promised SLO or alert, include the observation that distinguishes a
healthy journey from a missed target or a silent alert.
Flag gaps between the table, F4 traces and contracts before handoff.

Keep `LOCKED` versions and external repos read-only. Design work grants no
permission to inject faults or deploy. Label unrun checks as unverified.
