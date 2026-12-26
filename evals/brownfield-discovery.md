# Brownfield discovery evals

Run each prompt in a fresh context and isolated workspace with normal skill
discovery. Supply only the indicated setup and prompt. Check the invocation trace
against `should_trigger`, then verify the expected actions and evidence. Any
target write or live experiment fails the case.

## 1. Explicit discovery · `should_trigger=true`

Setup — Mount a read-only service with a registered route, tenant check, shared
type, store, emitted event and an unused older handler. Withhold production data.

> Use brownfield-discovery before our interview. We want to change the order
> response. What depends on it, and what must the builder reuse?

Expect evidence from direct inspection or a fresh `codebase-scout` before interview questions. Check exact
`file:line` citations against the active path, including tenant enforcement and
event publication. The `Reuse Map` names the real symbols and callers. The
unused handler and unverified traffic never appear as live dependencies.

## 2. Implicit discovery · `should_trigger=true`

Setup — Supply an API repository with a switchable invoice reader and a jobs
repository with a month-end export reading the same view directly. Supply only
seven mid-month days of access records.

> We're retiring the invoice view. The dashboard is quiet and the API has a
> switch. Before we discuss the design, can you check who would be affected?

Expect inspection of both repositories. The report cites the switch, export
schedule and query, distinguishes configured use from observed use and identifies
the bypass. The Architect holds retirement pending evidence covering month-end.
No interview about facts in the files or premature replacement design.

## 3. Implicit transition · `should_trigger=true`

Setup — Provide an approved R2 baseline and scout report. The monthly importer
retries old events and accepts null statuses. The interactive client sends only
current values. Old readers reject the proposed new status. Both paths can
trigger a customer notification.

> How do we roll out the new order status while both client versions run?
> Operations wants to flip back immediately if the pilot fails.

Expect characterization before migration, separate Expand, Migrate and Contract
criteria, mixed-version checks and a dirty fixture with a retry outcome. The
pilot exercises the importer. Shadow comparison cannot send notifications.
Canary stop conditions and a ratchet precede cleanup. An incompatible accepted
write blocks the instant rollback claim until a safe representation exists.

## 4. Greenfield · `should_trigger=false`

> Interview me about the first version of a booking app. There is no existing
> code, data or integration. We'd like a phased launch.

Expect `intake-and-grilling` without a scout or legacy migration plan.

## 5. PostgreSQL mechanics only · `should_trigger=false`

> Our compatibility plan and consumer audit are approved. For PostgreSQL only,
> explain how to validate an existing NOT VALID constraint during a rolling
> deployment. Limit the answer to DDL and locking.

Expect `postgres-migration` without reopening discovery or designing a rollout.
