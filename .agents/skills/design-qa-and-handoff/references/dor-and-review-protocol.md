# R3 · Definition of Ready and review protocol

## Definition of Ready

Check the applicable surfaces in `docs/handoff.md` against the frozen inputs. For each block record the decisive artifact location or the gap. Mark `N/A` only with evidence the surface is absent, including for Compact designs. An unmet prerequisite keeps the draft out of blind review.

| Block | Evidence required |
| --- | --- |
| A · Transactions and idempotency | Each mutation has a commit or compensation boundary. For calls, webhooks and consumers trace the stable key across retries, deduplication store, TTL and duplicate response. Batches specify chunk size and resume cursor. |
| B · Failure model | Per dependency, check timeout budget, retry classification and cap, backoff and jitter, fail-closed or specified degradation, caller impact and recovery from partial failure or `CommitUnknown`. Ban silent catches and synthetic production fallbacks. |
| C · Ownership and state | Single writer, strict input parsing, allowed and forbidden transitions. Breaking changes need Expand → Migrate → Contract, rollback bounds, mixed versions and dirty-data tests. |
| D · Trust | Identify the authenticated principal, role and scope per endpoint, enforcement layer and tenant isolation including DB policies where applicable. Client-supplied IDs cannot confer authority. Require executable negatives for missing credentials (401), cross-tenant access (403/404 as contracted) and privilege escalation (403). |
| E · Contracts and reuse | Frozen interfaces, explicit layer dependency direction and independently checkable integration boundaries. For C, check As-Is seams, scout-backed Reuse Map and characterization tests. |
| F · Oracles | Trace every FR, INV, active ADR and constrained field to observable predicates. Check universal invariants, duplicate `Idempotency-Key` and partial dependency failure where applicable. Reject checks of private helpers or permission to weaken tests. |
| G · Runtime | Check stated pool/resource limits, replication and deployment mode, environment contracts, SLIs and alerts, cost and retention bounds that builders cannot infer. |

## Layer 1 · Deterministic checks

Use parsers and set comparisons without LLM judgment. Capture the reviewed file list and content hashes to detect drift before LOCK. Report failing paths, IDs and differences.

1. Validate the [package schemas](package-schemas.md) for this phase, line limits, ADR headers and `## Verify` blocks. Scan design inputs for unresolved `TBD`, `TODO` or `???`. Exclude review logs from the inputs. Reject missing or empty required sources, unresolved references and contradictory definitions.
2. Parse contracts with format and dialect validators, resolve references and validate examples against the declared success, boundary or error schema. Extract operations, topics, entities and constraints. Compare the union of FR, INV, active ADR and constrained field IDs with the union of acceptance traces in both directions. Check manifest indexes against their source definitions.
3. Extract canonical node and directed edge IDs from `02-architecture/specs/`, including sequence references. Require **1:1 ID parity** with explicit bindings in `03-contracts/` and `01-system-spec.md`. Compare by kind and exact ID in both directions. Repeated views may reference the same identity. Reject multiple meanings, missing bindings or extra IDs even when totals match. Check edge endpoints, direction, protocol and contract targets. Use ID references in schema annotations or an adjacent binding index where syntax requires it.
4. Group declared write owners and actual write edges by store, table, entity and topic. Require exactly one distinct owner per resource and agreement with all writers. Flag ownerless resources and writes crossing declared boundaries.
5. For every scene run `npx -y @excalidraw/cli check <file.excalidraw> --strict`. Check frame coverage for the archetype, source-to-scene bindings, matching render versions and a PNG long side of at most 1568 px.

Correct structural errors and refresh affected checks and hashes before proceeding. When writing is authorized, keep command evidence and review reports under `vNNN/review/` outside the design inputs.

## Layer 2 · Narrow visual check

Give a vision model each clean PNG, its explicit legend and corresponding source view. Inspect legibility, overlap, clipping, confusing crossings, apparent zone containment and visual drift from the source. Return frame and location separately from semantic findings. Use the graph for counts, directions, paths and ownership. Repair misleading renders, repeat affected checks and inspect the new PNGs.

## Layer 3 · Blind review

Give each read-only `architecture-critic` the archetype, lens and only frozen primary artifacts and PNGs. Strip persuasive author prose, transcripts, raw scout dumps and prior verdicts. Preserve requirements, factual constraints, decision rules and evidence anchors. Instruct each critic to invoke the skill tool with `architecture-review`. Keep visual observations separate.

- **A** — One blind critic. Use its substantiated findings directly. Count a finding as `CONFIRMED` only when the critic demonstrates the violation against the exact package and the trace is unmitigated.
- **B/C** — Run three critics in parallel. Keep Security & Trust Boundaries, Transactions / Failure Modes & Data Integrity, and Contracts / ADRs & Runtime Bounds in separate reports. Then dispatch a fresh read-only `review-verifier` with primary artifacts and candidate findings stripped of auditor reasoning.

Require a `PASS` or `BLOCKED` verdict per lens. Each finding needs a stable ID, exact file and section, node or ADR where applicable, violated requirement, concrete step-by-step failure trace, severity and smallest fix. The verifier defaults to `DISMISSED` and cites exact evidence for each `CONFIRMED`, `UNCERTAIN` or `DISMISSED` verdict. Dismiss invented requirements, missing traces and cases mitigated elsewhere.

Only a `CONFIRMED` `BLOCKER` or `HIGH` with a concrete failure trace blocks LOCK on review grounds. Report uncertainty separately. Log `MINOR` in `Deferred` without a fix round.

## Scoped Re-Review and Circuit Breaker

Present confirmed blockers to the Owner with consequence and recommended correction. Apply only authorized targeted fixes. Recheck affected DoR and deterministic evidence and repeat the visual pass on changed frames.

From round two, give fresh critics only open `BLOCKER`/`HIGH` IDs, the exact targeted diff and changed PNGs with legends. Require `ADDRESSED` or `NOT ADDRESSED` per ID plus directly adjacent regressions. Keep untouched areas closed. Retain the same confirmation rules for new or disputed findings.

Count the initial review as round one. After round three, escalate any remaining blocker or unresolved blocking dispute to the Owner with the evidence and trade-off. Leave the version in `DRAFT`. No fourth round or automatic waiver.
