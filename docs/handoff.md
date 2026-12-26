# Shared Package Inventory & Definition of Ready

Shared reference for `design-qa-and-handoff`, `design-retro`, and review/decomposition subagents. For JSON schemas, 3-layer review mechanics, and the R4 Builder Check gate, load `design-qa-and-handoff`.

## Minimal Locked Design Package (`projects/<YYYY-MM-DD>-<slug>/vNNN/`)

Each file owns one distinct concern with zero prose duplication across files:

| Path | Role | Must Contain | Keep Out |
| :--- | :--- | :--- | :--- |
| `00-manifest.json` | Single index & lock record | `status` (`DRAFT`/`LOCKED`), `locked_at`, archetype (`A`/`B`/`C`), indexes for `components`, `contracts`, `adrs`, `reuse_map`, `bounds` (`Always`/`Ask`/`Never`), `task_index` (`06-tasks.json`) | Narrative prose, full repo trees, duplicated task rows |
| `ledger.md` | Living epistemic state | 4 buckets (`Observed Facts`, `Hard Constraints & Non-Goals`, `Reversible Assumptions [Signpost + Hedging]`, `Blocking Unknowns`) | Long chat transcripts |
| `01-system-spec.md` *(<= 200 lines)* | Behavioral spec & invariants | Scope + `>= 3` `Non-Goals`; EARS or `Given/When/Then` scenarios (`FR-###`, `INV-###`); allowed **and forbidden** state transitions; Failure Model matrix; explicit `MUST NOT` list (banning silent catches / synthetic prod fallbacks); runtime/infra constraints not inferable from code | Personas, meeting history, private helper names, step-by-step code |
| `02-architecture/` | Visual & structural topology | `specs/*.json` & `*.mmd` (canonical graph source), compiled `*.excalidraw`, rendered `frames/F1..F4.png` (clean style, `<= 1568 px` long side) | Unlabeled arrows, mystery boxes unlinked to contracts |
| `03-contracts/` | Primary capability equalizer | Machine-validatable schemas (`openapi.yaml`, `asyncapi.yaml`, `schema.sql`, `.proto`, `*.schema.json`) + **2–3 canonical payload examples** per key contract (valid, boundary, canonical error format e.g. RFC 9457) | Prose restatements of schema fields, invalid JSON with `...` or `TODO` |
| `04-adr/ADR-NNN.md` *(<= 60 lines each)* | Decision memory | Frontmatter (`id`, `applies_to`, `status`), imperative `MUST`/`MUST NOT` decision, rejected alternatives (2–3 lines why), `Reopen if` trigger, executable `## Verify` check | Multi-page essays, contradictory active ADRs |
| `05-verification/acceptance.json` | Immutable oracle for builders | Structured predicates (`id`, `trace_to`, `oracle_type`: `contract`/`pbt`/`negative_security`/`e2e`, `scenario`, `command`, `passes: false`) including **mandatory negative tests** (`401` unauthenticated, `403/404` cross-tenant IDOR, duplicate `Idempotency-Key`, partial dependency failure) | Brittle private-method mocks, vague "works well" criteria |
| `06-tasks.json` + `tasks.md` | Vertical implementation DAG | Generated in R4 by `task-decomposer`: `id`, `goal`, `slice_type` (`vertical`/`migration-expand`/`migration-contract`), `depends_on`, `consumes`/`produces`, `reuse` (brownfield files not to duplicate), `trace_to`, `contract_refs`, `adr_refs`, `acceptance_refs`, `verify_cmd`, `review_focus` | Full implementation code, `TBD` placeholders |

## Definition of Ready (DoR) Before `LOCK`

Verify every applicable block before entering R3 review (mark `N/A` only with evidence that the surface is absent):

- **A. Transactions & Idempotency:** Every mutating operation defines its exact boundary (single local ACID TX, Transactional Outbox, or compensating Saga); every external call/webhook/consumer specifies deterministic idempotency key source (never regenerated on retry), storage, TTL, and duplicate response; batch/backfill operations specify chunk size and resumable cursor.
- **B. Errors, Timeouts & No Silent Fallbacks:** Every external dependency has timeout budget, retryable vs non-retryable split, backoff+jitter policy, explicit `fail-closed` vs `degrade-gracefully` rule, partial-failure handling (`CommitUnknown`), and a `MUST NOT` banning silent catches or fake fallbacks.
- **C. Schema Ownership, States & Migrations:** Every store/table/topic has a single writer; stateful entities define allowed **and forbidden** transitions plus strict boundary parsing; breaking schema changes split into `Expand → Migrate → Contract` with mixed-version compatibility and dirty-data tests.
- **D. AuthN/AuthZ, Tenancy & Trust Boundaries:** Trust boundaries and AuthZ enforcement layer (including DB RLS / `session.tenant_id`, forbidding trust in client-supplied `tenant_id`/`user_id`) are explicit; every endpoint has a role/scope matrix; `05-verification/acceptance.json` contains executable negative security tests (`401`, cross-tenant `403/404`, privilege escalation `403`).
- **E. Contracts, Reuse Map & Vertical Slices:** All files in `03-contracts/` are syntactically valid and frozen; brownfield packages include an explicit `Reuse Map` naming existing symbols/modules to extend rather than duplicate; layer dependency direction is explicit.
- **F. Observable Oracles & Invariants:** Critical requirements and ADRs map to observable contract checks or universal properties (balance conservation, idempotency, state monotonicity), never internal private methods.
- **G. Runtime & Infra Bounds:** Pool limits, replication/deployment mode, env contracts, SLIs/alerts, and cost/retention constraints not inferable from code are stated explicitly.
