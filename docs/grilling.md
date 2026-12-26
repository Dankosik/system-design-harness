# Requirements Grilling Protocol

Extract the smallest set of decision-reversing requirements without turning discovery into a questionnaire or anchoring prematurely on a solution.

## Core Dialog Rules

- **Decision-Reversing Filter:** Before asking a question, verify internally which hard-to-reverse decision (topology, store, consistency, contract, tenancy, migration) flips under different answers. If nothing flips—or the choice is cheaply reversible (Type 2)—do not ask; record a default in `Reversible Assumptions` with a `Signpost` and `Hedging Seam`.
- **One Axis Per Turn:** Ask **1 primary question** (or at most 2–3 tightly coupled binary/choice options on one axis) per turn. Never dump a 10-question checklist.
- **Default + Risk Scenario + Price:** Translate technical jargon (`RPO`, `RTO`, `linearizability`, `CQRS`) into concrete failure stories and offer a lean default so the Owner can simply say "yes" or push back:
  - *Avoid:* "What are your durability and consistency requirements?"
  - *Use:* "For a lean v1, I recommend single-region managed Postgres with daily snapshots (up to 24h data loss in a rare outage) and 10s cache delay on analytics. Acceptable, or is losing even one confirmed write unacceptable?"
- **Ground in Past Behavior:** Ask how the workflow runs today, where failures last hurt, and what makes v1 a failure—not speculative 3-year projections.
- **Anti-Sycophancy & Conflict Check:** Never praise or accept mutually exclusive constraints (e.g., 2-week solo MVP + multi-region active-active + strong consistency). Name the physical conflict in one sentence and force an A/B/C trade-off with explicit cost.
- **Stop Criterion:** Move to Gate 1 once `Blocking Unknowns` is empty and ~70% certainty is reached (typically 4–7 focused rounds); capture the remaining 30% as `Reversible Assumptions`.

## The 8 Decision-Reversing ASR Axes

Only probe axes relevant to the product; close low-risk axes in one compact default bundle:

| # | Axis | Plain-Language Probe | Lean Default | Flip Trigger | Structural Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Durability (RPO)** | If the DB dies at 15:00, can we re-enter today's work or is 1 lost write a financial/legal failure? | Daily snapshot / PITR, single primary RDBMS | Zero loss on confirmed writes | Sync multi-AZ, WAL archiving, append-only ledger, transactional outbox |
| 2 | **Availability & Blast Radius** | Down in peak hours: what breaks after 5 min vs 2 hours? Can reports fail without stopping orders? | Single region, managed DB, auto-restart | Outage >15 min = direct loss / SLA penalty | Multi-AZ failover, circuit breakers, split critical path into separate deployable unit |
| 3 | **Consistency & Freshness** | Two users book the last slot simultaneously—reject one with slightly slower checkout, or reconcile manually? Is a 10s stale view fine? | Read replicas, short cache, eventual projections | Double-spend/overbook forbidden; strict read-your-writes | Single ACID store, explicit locks/versions (`FOR UPDATE` / CAS), no stale cache on write path |
| 4 | **Load Shape & Burstiness** | Steady traffic or 20x–100x spikes on drops/webhooks? Read-heavy or write-heavy? | Sync HTTP + single RDBMS, vertical scale | Sharp 20x+ bursts or heavy ingest/analytics | Queue buffering + backpressure/workers, read/write split or OLAP offload, partitioning |
| 5 | **Sync vs Async & External APIs** | Must the user wait for the final answer, or is "accepted, notify in 30s" fine? What if partner API is down 20 min? | Sync HTTP with short timeout + error reply | Slow/flaky external API requiring guaranteed completion | Async contract (`202` + webhook/poll), outbox, `Idempotency-Key`, backoff+jitter, Saga |
| 6 | **Tenancy, Security & Residency** | If tenant A's report slows tenant B—or a bug leaks one row—apology or company-ending? EU/US/local residency or PCI/HIPAA? | Pool model (shared DB + `tenant_id` + RLS) | Dedicated isolation, BYOK, regional residency, PCI | Bridge/Silo DBs, regional routing, isolated sensitive zone |
| 7 | **Access Patterns & Lifecycle** | Lookup by ID/joins, full-text search, point-in-time audit history, or year-long aggregates? GDPR erasure needed? | Normalized Postgres + indexes | Full-text across millions, time-series, audit-at-T, GDPR purge | Dedicated search/OLAP engine, bitemporal/audit log, TTL partitions, crypto-shredding |
| 8 | **Volatility, Team & Brownfield** | Which area changes weekly vs yearly? Who is on call at 2 AM? Which legacy systems cannot change? | 1 modular monolith, team's boring stack | Independent teams blocked on deploys, rigid legacy seams | Volatility-aligned module/service split, Strangler Fig / ACL, or rejecting microservices |

Skip cosmetic UI details, copy, and unindexed form fields during architectural grilling.

## Fast User Flows & Non-Goals

1. **Walking Skeleton First:** Capture 1–2 core journeys as 4–7 `Pivotal Events` (past tense: `OrderPlaced → PaymentCaptured → Fulfilled`), naming the **Read Model** (what the actor must see before acting) and any **Hotspots** (unresolved risks). Keep complex error branches as short separate traces rather than bloated `if/else` graphs.
2. **5-Point Critical Flow Audit:** On every step that mutates money, permissions, shared state, or external systems, verify:
   - **Partial failure:** step 3 times out after step 2 succeeded—compensate, retry, or manual queue?
   - **Duplicates / retries:** double-click or duplicate webhook—what deterministic key ensures idempotency?
   - **Concurrency:** two actors edit the same resource/limit—LWW, optimistic lock conflict, or serialization?
   - **Cancellation / reversal:** until which `Pivotal Event` is reversal allowed?
   - **AuthZ & tenancy:** who may view, trigger, approve, and cancel this step?
3. **Mandatory Non-Goals:** For every ~3 hard constraints, propose 2–3 **plausible, intentionally rejected goals** (e.g., *"No offline mode in v1"*, *"No cross-service ACID"*, *"Fixed 2-role AuthZ—no custom RBAC"*). Reject trivial truisms ("system should not crash").

## Externalized 4-Bucket Ledger (`ledger.md`)

Update `projects/<date>-<slug>/vNNN/ledger.md` after every round and display only the **2–4 line delta** in chat:

1. **Observed Facts (`F-01`):** Ground truth read from an existing repo, schema, or metric, with exact file/source pointer. Flag immediately if the Owner's statement contradicts an observed fact.
2. **Hard Constraints & Non-Goals (`C-01`, `NG-01`):** Confirmed ASRs, deadlines, compliance bounds, and rejected goals. Invariant across all later rounds.
3. **Reversible Assumptions (`A-01`):** Accepted Type-2 defaults with three mandatory fields: **Default**, **Hedging Seam** (cheap pivot path kept in design), and **Signpost** (observable threshold that triggers revisiting).
4. **Blocking Unknowns (`U-01`):** Type-1 open questions naming the exact decision blocked by each unknown. Must reach **0** before leaving R0.
