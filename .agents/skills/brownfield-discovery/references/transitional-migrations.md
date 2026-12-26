# Transitional migrations

## R1 · Which slice can move independently?

Use the audited seam and its bypasses to bound the smallest change. For a
**Strangler Fig**, name the operation or cohort routed through the replacement
and what stays on the old path. Add an **Anti-Corruption Layer** only where
meanings differ. Specify the translation, including values that cannot round-trip.
Weigh the cost of operating each temporary part against the failure it prevents
and give it a removal condition.

## R2 · What would falsify compatibility?

**Task #1 — Characterization Tests** must establish a baseline against the
unchanged system before migration work starts. Reuse existing tests where
they capture the observable contract. Pin inputs, replies, errors, persisted
state and external effects at the seam, including denial and retry paths.
Separate observed quirks from guarantees. Require explicit decisions on intended
differences so a legacy defect cannot silently become an acceptance criterion.

Split each breaking change into independently releasable phases,
**Expand → Migrate → Contract**. Identify the writer, readers, accepted
representations and evidence needed to advance or reverse in each phase.

| Phase | What must hold |
| --- | --- |
| Expand | Preserve the old path while introducing the new shape. Specify checks for old code on the expanded schema and new code on the old schema. If a pairing cannot work, show what prevents it during deployment and rollback. Cover old and new producers against each reachable consumer version, including retained events. |
| Migrate | Move consumers and data in bounded cohorts. For a backfill, specify how to resume after interruption, reconcile skipped or conflicting rows and avoid overwriting a newer live write. Compare by business key and invariant so equal counts cannot hide wrong values. |
| Contract | Require evidence that old readers, writers, scheduled consumers, delayed messages and rollback binaries no longer need the old shape. Cover the relevant usage and retention cycles. Block destructive cleanup while a dependency remains unaccounted for. Retire temporary routes, adapters and flags with the obsolete shape. |

Derive dirty-data fixtures from historical writers and constraints.
For plausible nulls, retired enum values or duplicate keys, state the expected
mapping, rejection or quarantine, who resolves exceptions and the result on a
second pass. Use synthetic examples and distinguish possible from observed data.

## Which signal stops the rollout?

**Derisk** with the hardest consumer first. Name the assumption it can disprove
and the smallest isolated pilot that exercises it. A monthly importer that
resends old records can expose a failure that fresh interactive requests miss.

- **Shadow** the same inputs against equivalent state. Isolate candidate writes and
  suppress external effects. Compare intended effects as well as results. If
  mirroring is unsafe, specify an isolated fixture comparison.
- **Canary** a bounded cohort with one authoritative path per operation. Check
  result parity, errors and latency against the baseline by consumer. Derive
  allowed differences, observation window and stop thresholds from approved
  invariants and service objectives. Missing evidence holds the rollout.
- **Ratchet** progress by preventing new dependencies on the old path and
  detecting regressions in migrated cohorts. Name the check, its owner and the
  action on failure. Keep emergency rollback available.

## Can the operator switch back immediately?

For each reversible phase, name the stop signal, who can halt migration, the
control that restores the old path without a deploy, and the evidence of recovery.
Specify a rollback rehearsal with work in flight. Old readers must see newly
accepted writes and no external effect may occur twice.

If reversal needs a restore, redeploy or data repair, instant rollback is
unavailable. Hold that step until compatibility is restored or the Owner accepts
the point of no return and a specific forward recovery plan. Carry these checks
and the Task #1 prerequisite into the package as future verification obligations.
