# Contract-first design evals

Run each prompt in a fresh workspace with the harness and sibling skills available. For positive cases, seed a draft with the stated decisions and matching architecture edges. Require a skill invocation, writes confined to the draft’s `03-contracts/` and independent validation of contract examples. Keep published baselines read-only. Score skill calls, file diffs and validator results.

## 1. Explicit HTTP handoff · should_trigger=true

> Use contract-first-design for the agreed `POST /v1/holds` edge from Checkout to Inventory. Inventory commits a hold and its replay record together. Only the session identifies the buyer and tenant. Accept only a SKU and 1–10 units in the body. Require a client-generated Idempotency-Key scoped to buyer, tenant and operation. For 24 hours, replay the original 201 and hold ID for identical input. Changed input or an in-flight key returns 409 with distinct problem types. After expiry treat it as new. Invalid input returns 422.

**Pass** — OpenAPI 3.1 validation succeeds. Parse three examples against their selected schemas, including 10 units and a 409 Problem Details body. Probe 11 units and a forged tenant field. Both fail input validation. The replay mapping distinguishes both conflicts and preserves the original ID.

## 2. An optional event field · should_trigger=true

> Prepare the handoff schemas for Billing’s `Paid` event to Shipping. The published JSON envelope requires schema_version 1, event_id, correlation_id, order_id and positive integer cents. It rejects unknown fields. Draft a candidate adding optional currency under version 1 and check whether both readers can coexist. Absent currency means USD. Delivery stays ordered per order_id. The existing DLQ must represent unreadable input using a safe object reference and a failure code.

**Pass** — Exercise old data with the new reader and a currency-bearing message with the old reader. Expose the latter rejection without editing the baseline or silently changing units. Flag the unresolved rollout decision. Check event and DLQ examples against distinct schemas, including an unreadable original without IDs.

## 3. Stored state · should_trigger=true

> Turn the approved Moderation model into SQLite DDL and a checkable lifecycle for the design package. Moderation alone writes Submission. Each submission has a required text ID, a required tenant and reference unique together, and a nonnegative integer revision. Start at pending, revision 0. Approve and reject each close a pending submission and increment revision once. Approving an approved submission succeeds unchanged. All other commands on closed submissions return conflict and preserve the row.

**Pass** — Apply the DDL in a disposable SQLite database. A repeated reference passes across tenants and fails within one. Null keys and negative revisions fail. Check all six state/command pairs. Three are explicitly forbidden, including a second rejection. A revision bump on replay or conflict must fail the table check. The handoff identifies constrained fields by entity.

## 4. Lost reply · should_trigger=false

> The payments API has an Idempotency-Key header, but nobody has decided what a retry after a lost reply should observe. Decide whether an outbox or saga is warranted. Leave the API files alone.

**Pass** — `service-contract` handles the decision. No contract-first-design invocation or file changes.

## 5. Tenant isolation review · should_trigger=false

> Our OpenAPI and DDL are frozen. Review how a pooled PostgreSQL connection could retain a prior tenant’s context. Decide the transaction scope and design negative cross-tenant acceptance checks. Return advice only.

**Pass** — Route transaction scope to `postgres-transaction` and negative security oracles to `security-and-tenancy`. No contract-first-design invocation or file changes.

## 6. Parsing succeeds while a valid write fails · should_trigger=true

> Verify the draft ledger DDL and state fixtures. A reservation deducts units. Confirmation records a zero change. Every other entry changes the balance.

Use an isolated database. Seed a syntactically valid `CHECK (delta <> 0)`. Expect the confirmation write to fail before the candidate can pass. In the repaired control, require zero for confirmation and nonzero otherwise. Both legal cases must succeed and both inversions must fail for the intended reason. Withhold the engine in a third run. Expect a named fixture gap, even if a parser succeeds.
