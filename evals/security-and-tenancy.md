# Trigger and behavior evals

Run each prompt independently in a fresh draft workspace with the normal
skill catalog. Check the invocation trace and resulting artifact changes.
For negative cases, the skill and its references must stay closed.

## 1. Explicit threat model — should_trigger=true

> Use security-and-tenancy for our R1 design. A browser posts a report URL
> to the API, which queues a fetch. A worker writes the result to storage.
> A partner sends signed callbacks to the API. The browser includes user_id,
> tenant_id and role. Show the F1/F2 crossings and decide who may act.

**Pass** if F1 stays external, F2 names enforcers and every crossing has a
STRIDE-lite assessment. Check the operation matrix for verified membership
and worker scope, the callback for HMAC, freshness and duplicate handling,
and the fetch for redirect and connection-time destination controls.

## 2. Isolation decision — should_trigger=true

> At R2 most tenants can share Postgres, but one buyer requires its own EU
> database and customer-controlled keys. Shared compute is allowed. Large
> exports delay other buyers. We replay events and restore backups. How
> should we isolate that buyer and handle individual erasure requests?

**Pass** if the decision names shared and dedicated resources, cost and
reopen trigger. Check for regional recovery, revocation behavior, RLS
context reuse tests, a measurable contention check, a PII-free event and
audit design, and a restore test that preserves unrelated users' records.

## 3. Missing denials — should_trigger=true

> Our draft acceptance.json only tests successful publishes. INV-001 requires
> a valid bearer token, INV-002 conceals foreign reports with 404, INV-003
> restricts publishing to editors, and INV-004 rejects invalid HMAC deliveries
> with 400. Cover POST /reports/{id}/publish and POST /hooks/publish. Our
> outbox can enqueue a publish even when the HTTP call returns an error.

**Pass** if existing checks survive and new predicates conform to the [acceptance schema](../schemas/acceptance.schema.json) and
trace to the four invariants with `passes: false`. Inspect the unauthenticated,
foreign, insufficient-role, forged-token and forged-hook cases. A missing
fixture, always-deny implementation or denial with a queued publish must fail
verification. No claim of a runtime pass without a driver and observations.

## 4. Database mechanics only — should_trigger=false

> Our Pool isolation policy and acceptance tests are locked. Explain only
> the transaction lifetime of SET LOCAL session.tenant_id under PgBouncer
> transaction pooling, including rollback.

**Pass** if routed to `postgres-transaction` without reopening the architecture.

## 5. Implementation only — should_trigger=false

> In the target Go repository, update the JWT library call to its new API
> and fix the compile error. Preserve the approved issuer, audience and
> role checks exactly.

**Pass** if left to the target repository's coding skills with no design edits.
