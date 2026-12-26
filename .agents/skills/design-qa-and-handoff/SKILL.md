---
name: design-qa-and-handoff
description: >-
  Prepare or audit a design package, coordinate independent review and trial decomposition, verify coverage, or present the complete candidate for Owner LOCK.
---

# Design QA and handoff

The Owner approves the exact design and tasks that passed review. For an audit, inspect only. Keep external repositories and LOCKED versions read-only.

## R3 · Verify the DRAFT

1. Assemble [the package](../../../docs/handoff.md). Freeze design inputs and run [candidate checks](references/dor-and-review-protocol.md).
2. On the same snapshot dispatch independent [review](references/dor-and-review-protocol.md) and [Builder Check](references/builder-check-gate.md) in separate [fresh contexts](../../../docs/delegation.md). They may run concurrently.
3. Resolve findings and verify the resulting task pair. A changed input invalidates dependent checks and tasks. Repeat affected checks in fresh contexts where independence matters. Capture the complete verified file set and hashes including tasks. On resume, treat partial or stale draft outputs as incomplete.

## R4 · Sign-off

Present the complete version with links, checks, costs and remaining uncertainties. Missing evidence, unresolved blockers or absent approval keep it DRAFT. An unattended run stops here.

After explicit Owner approval, compare the complete file set and hashes with the verified candidate. On drift revalidate and seek fresh approval. Otherwise change only `status` and `locked_at` together in the manifest, validate it and confirm the rest is unchanged. Hand off to the target repository for implementation. Revisions require a new version.
