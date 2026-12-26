# Locked Design Package, Blind Review & Builder Check

Produce a compact, machine-verifiable handoff package that fresh coding agents can decompose and implement without inventing missing contracts or drowning in prose.

## Minimal Locked Design Package (`projects/<date>-<slug>/vNNN/`)

Each file owns one distinct concern with zero prose duplication across files:

| Path | Role | Must Contain | Keep Out |
| :--- | :--- | :--- | :--- |
| `00-manifest.json` | Single index & lock record | `status` (`DRAFT`/`LOCKED`), archetype (`A`/`B`/`C`), lock timestamp, component/contract/ADR/task mapping (`Task → Contracts, ADRs, Reuse-Files, Verify-Cmds`), `Always / Ask / Never` bounds | Narrative prose, full repo trees |
| `ledger.md` | Living epistemic state | 4 buckets (`Observed Facts`, `Hard Constraints & Non-Goals`, `Reversible Assumptions [Signpost + Hedging]`, `Blocking Unknowns`) | Long chat transcripts |
| `01-system-spec.md` *(<= 200 lines)* | Behavioral spec & invariants | Scope + `>= 3` `Non-Goals`; EARS or `Given/When/Then` scenarios (`FR-###`, `INV-###`); allowed **and forbidden** state transitions; Failure Model matrix; explicit `MUST NOT` list (banning silent catches / synthetic prod fallbacks); runtime/infra constraints not inferable from code | Personas, meeting history, private helper names, step-by-step code |
| `02-architecture/` | Visual & structural topology | `specs/*.json` & `*.mmd` (canonical graph source), compiled `*.excalidraw`, rendered `frames/F1..F4.png` (clean style, `<= 1568 px` long side) | Unlabeled arrows, mystery boxes unlinked to contracts |
| `03-contracts/` | Primary capability equalizer | Machine-validatable schemas (`openapi.yaml`, `asyncapi.yaml`, `schema.sql`, `.proto`, `*.schema.json`) + **2–3 canonical payload examples** per key contract (valid, boundary, canonical error format e.g. RFC 9457) | Prose restatements of schema fields, invalid JSON with `...` or `TODO` |
| `04-adr/ADR-NNN.md` *(<= 60 lines each)* | Decision memory | Frontmatter (`id`, `applies_to`, `status`), imperative `MUST`/`MUST NOT` decision, rejected alternatives (2–3 lines why), `Reopen if` trigger, executable `## Verify` check | Multi-page essays, contradictory active ADRs |
| `05-verification/acceptance.json` | Immutable oracle for builders | Structured predicates (`id`, `trace_to`, `oracle_type`: `contract`/`pbt`/`negative_security`/`e2e`, `scenario`, `passes: false`) including **mandatory negative tests** (`401` unauthenticated, `403/404` cross-tenant IDOR, duplicate `Idempotency-Key`, partial dependency failure) | Brittle private-method mocks, vague "works well" criteria |
| `06-tasks.json` + `tasks.md` | Vertical implementation DAG | Generated in R4 by `task-decomposer`: `id`, `depends_on`, `slice_type` (`vertical`/`migration-expand`/`migration-contract`), `consumes`/`produces`, `reuse` (brownfield files not to duplicate), `contract_refs`, `adr_refs`, `acceptance_refs`, `verify_cmd`, top failure focus | Full implementation code, `TBD` placeholders |

## Definition of Ready (DoR) Before `LOCK`

Verify every applicable block before entering R3 review (for Archetype A, mark N/A explicitly only where genuinely absent):

- **A. Transactions & Idempotency:** Every mutating operation defines its exact boundary (single local ACID TX, Transactional Outbox, or compensating Saga); every external call/webhook/consumer specifies deterministic idempotency key source (never regenerated on retry), storage, TTL, and duplicate response; batch/backfill operations specify chunk size and resumable cursor.
- **B. Errors, Timeouts & No Silent Fallbacks:** Every external dependency has timeout budget, retryable vs non-retryable split, backoff+jitter policy, explicit `fail-closed` vs `degrade-gracefully` rule, partial-failure handling (`CommitUnknown`), and a `MUST NOT` banning silent catches or fake fallbacks.
- **C. Schema Ownership, States & Migrations:** Every store/table/topic has a single writer; stateful entities define allowed **and forbidden** transitions plus strict boundary parsing; breaking schema changes split into `Expand → Migrate → Contract` with mixed-version compatibility and dirty-data tests.
- **D. AuthN/AuthZ, Tenancy & Trust Boundaries:** Trust boundaries and AuthZ enforcement layer (including DB RLS / `session.tenant_id`, forbidding trust in client-supplied `tenant_id`/`user_id`) are explicit; every endpoint has a role/scope matrix; `05-verification/acceptance.json` contains executable negative security tests (`401`, cross-tenant `403/404`, privilege escalation `403`).
- **E. Contracts, Reuse Map & Vertical Slices:** All files in `03-contracts/` are syntactically valid and frozen; brownfield packages include an explicit `Reuse Map` naming existing symbols/modules to extend rather than duplicate; layer dependency direction is explicit.
- **F. Observable Oracles & Invariants:** Critical requirements and ADRs map to observable contract checks or universal properties (balance conservation, idempotency, state monotonicity), never internal private methods.
- **G. Runtime & Infra Bounds:** Pool limits, replication/deployment mode, env contracts, SLIs/alerts, and cost/retention constraints not inferable from code are stated explicitly.

## Blind Review Protocol (R3)

Never grade your own design. Execute checks in strict order:

1. **Layer 1 — Deterministic Checks (Zero-LLM, Run First):**
   - Run `npx -y @excalidraw/cli check <file.excalidraw> --strict` on every diagram.
   - Verify no `TBD`/`TODO`/`???` placeholders remain; every node/edge ID in `02-architecture/specs/` maps 1:1 to `03-contracts/` and `01-system-spec.md`; every store has one write owner; every schema file parses cleanly. Fix all structural errors before spawning reviewers.
2. **Layer 2 — Narrow Visual Check (PNG + Legend):**
   - Inspect rendered `frames/*.png` strictly for visual legibility, overlap, clipped text, ambiguous boundary containment, and mismatch between visual appearance and `specs/` graph.
3. **Layer 3 — Blind Adversarial Review (Fresh Context, Stripped Author Prose):**
   - Dispatch `architecture-critic` with **only** the package files and PNGs—never chat history or persuasive author commentary (confident rationale triggers sycophancy).
   - For **Archetype A**, run one `architecture-critic` using `architecture-review`.
   - For **Archetypes B & C**, run focused parallel passes (Security & Trust Boundaries; Transactions, Failure Modes & Data Integrity; Contracts, ADRs & Runtime Bounds), keeping their reports separate, then pass candidate findings **without auditor reasoning** to a fresh skeptical `review-verifier` (default-dismiss: `CONFIRMED | UNCERTAIN | DISMISSED`).
   - **Blocking Rule:** Only `CONFIRMED` findings of `BLOCKER`/`HIGH` severity with a concrete failure trace block `LOCK`. `MINOR` notes never spin another fix round (log in `Deferred`).
   - **Scoped Re-Review & Circuit Breaker:** Round 2+ checks **only** the open `BLOCKER`/`HIGH` list and the targeted diff (`ADDRESSED | NOT ADDRESSED` + adjacent breakage). Maximum **3 review rounds**; if unresolved, halt and escalate to Owner arbitration.

## Fresh-Context Builder Check (R4)

After Owner `LOCK`, dispatch `task-decomposer` in a **fresh context** reading **only** `vNNN/` (never parent chat) using `decompose-tasks`:

1. **Bifurcation Gate:** Accept an ambiguity flag **only** when the decomposer demonstrates two incompatible implementations (`Interpretation A` vs `Interpretation B`) that change an external contract, schema, security boundary, or test, plus the concrete error cost of guessing wrong. Local single-module choices belong to the implementer.
2. **3-Bucket Sorting:**
   - `Answered in Package` → fix missing cross-reference in `00-manifest.json`; do not bother the Owner.
   - `Local / Reversible (Ruling)` → record default + rationale in `ledger.md` (`Reversible Assumptions`) and continue.
   - `Blocking (Owner Decision)` → collect **at most 1 ranked batch (<= 5–7 items)** ordered by `Impact × Uncertainty`, each with a recommended default. Stop only for data loss/irreversible migration, AuthZ/tenancy boundary ambiguity, incompatible contract change, or true guesswork without a safe default.
3. **Coverage Verification:** Confirm **0 orphan requirements** (every `FR-###`, `INV-###`, `ADR-###`, and constrained `Entity.field` cited explicitly in implementing task + verification predicate), **0 orphan tasks** (no scope creep), acyclic DAG, and `Expand` tasks strictly before `Contract`.
