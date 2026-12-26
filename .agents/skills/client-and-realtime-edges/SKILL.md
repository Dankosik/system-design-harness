---
name: client-and-realtime-edges
description: >-
  Design the web or mobile client–backend boundary in R1–R2. Use for direct API
  vs BFF, feed pagination, optimistic UI, offline sync, live updates and
  reconnects (polling, SSE, WebSockets), client auth and session expiry, presigned uploads,
  or browser and CDN caching.
---

# Client and realtime edges

What may the user believe and safely do when the screen disagrees with the server?

Use the confirmed journey and actual client capabilities. Stay at the architecture
level. Leave backend-only work and framework implementation outside this skill.

Open only the guides that could change the decision.

- Live updates, slow readers or missed events → [Realtime and catch-up](references/realtime-and-catchup.md)
- API shape, moving lists, pending edits or disconnected work → [Client state](references/client-state.md)
- Credentials, session expiry or account changes on requests or streams → [Sessions](references/sessions.md)
- Uploads, media publication or HTTP cache reuse → [Edge caching and uploads](references/edge-caching-and-uploads.md)

## R1 — Trace the user action through to the screen

On F2, follow the action across trust boundaries and back to the visible result.
Name who can confirm it, what the client can show meanwhile and which actions
must wait. Include copies that can answer without contacting that authority.

Keep the existing path or a direct request if it meets the user's needs.
Otherwise name the constraint it breaks, recommend the smallest change,
and give its cost and a concrete `Reopen if` condition.

## R2 — Challenge the promise at risk

For a selected client risk, interrupt the F4a/F4b sequence where client and
authority can diverge. Trace what survives, what the user sees on return and
how the client learns the outcome under current permissions. In a compact
design, resolve the risk in R1 without adding a round.

Make the failure observable. For example, after switching accounts while a
request is pending, the old reply cannot populate the new account's screen.
Distinguish a proposed acceptance check from behavior already observed.

## Hand off only the unresolved part

Invoke the skill tool separately for each applicable bare name. Bring the
resulting guarantee back to the same client trace.

- Server guarantees after lost replies, idempotency, outboxes or sagas → `service-contract`
- Database caching, sharding or server-side consistency → `system-design`
- OpenAPI or AsyncAPI schema authoring → `contract-first-design`
- Threat modeling or database row-level security → `security-and-tenancy`
