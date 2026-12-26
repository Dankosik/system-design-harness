# Latency and spend

## When is the result useful?

Measure provider time to first token (TTFT), user time to first usable output
and end-to-end completion separately. Trace the critical path through retrieval,
prefill, generation, tools, checks and rendering at the agreed load. Compare
tail latency and cost per successful task against the baseline.

| Caller requirement | Delivery |
| --- | --- |
| Only a complete, checked result is useful and fits the deadline | Return it synchronously after validation. |
| A safe prefix has value while the request stays open | Stream releasable units. Mark interruptions as incomplete and define whether disconnect cancels generation. |
| Work must survive disconnect or exceeds the interactive deadline and delayed results are acceptable | Use a background job with status, cancellation and an authorized result read. Distinguish accepted work from completion. |

If safety or grounding requires the whole answer, buffer it. Stream progress
only if useful. Never execute partial tool arguments. If the deadline and
required checks cannot coexist, surface the conflict before promising delivery.

## What bounds one run and all concurrent runs?

Define hard token, step and spend caps per request and per tenant over an
explicit accounting window. Derive values from the allowed workload and
budget. Keep a wall-clock deadline as well. Enforce limits outside the model.

- Before each dispatch, reserve against both remaining budgets atomically.
  Include input, bounded output and billed reasoning, tool fees and any other
  chargeable work. Enforce provider limits that make the reservation credible.
  If a route cannot bound the charge, exclude it from a hard-cap contract.
- Charge parallel branches, retries, fallbacks and resumed jobs to the same
  run. Reconcile actual usage and release unused reservations. Retain a
  conservative charge while cancellation or billing is uncertain.
- On exhaustion stop dispatch, cancel outstanding work where supported and
  expose an explicit limited or failed result. Test two concurrent requests
  that each fit alone but together exceed the tenant's remaining allowance.

## Which optimization earns its cost?

For repeated context, place stable instructions and tool definitions first
when the provider caches matching prefixes. Verify retention and isolation.
Measure cache hits and misses separately and budget for misses.

Require a measured cost, latency or availability gain to justify routing risk.
Evaluate the router and each fallback on the cases they actually receive,
including provider failure. Preserve data handling, tool scope and remaining
budgets as well as output checks on every route. If no eligible route remains,
return the agreed degraded outcome. A refusal must not trigger a search for
a weaker policy.
